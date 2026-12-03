/**
 * The front door.
 *
 * Vercel's own Password Protection is a Pro feature. This is the free version,
 * and it is better for this game anyway: the gate is diegetic. There is no
 * "enter password" screen, there is an invitation to Veyle House with a word
 * written on the back of it.
 *
 * It runs at the edge, before anything is served, so a visitor without the
 * word never receives the HTML, the bundle, the models or the audio — the game
 * is not merely hidden behind a screen, it is not sent.
 *
 * Set GAME_PASSWORD in the Vercel project's environment variables. Never in
 * this repository. If it is unset the door stands open, which is what makes
 * `vite dev` and `vite preview` work locally without ceremony.
 */

export const config = {
  // Everything but the favicon. `/__invitation` must NOT be excluded here:
  // excluding a path stops the middleware running on it at all, so the POST
  // that carries the word would never reach the code that checks it, and the
  // cookie would never be set. Calling middleware() directly in a test cannot
  // catch that, because the matcher is Vercel's, not the function's.
  matcher: ['/((?!favicon).*)'],
};

const COOKIE = 'veyle_invitation';
const THIRTY_DAYS = 60 * 60 * 24 * 30;

/** The cookie never holds the word itself, only a digest of it. */
async function digest(word: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`veyle:${word}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Constant-time comparison. Overkill against a friend with a link, but a
 * length-dependent early return is the kind of thing that is embarrassing to
 * have written on purpose.
 */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function invitation(wrong: boolean): Response {
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Veyle House</title>
<style>
  :root { color-scheme: dark; --ink: #1c1510; --card: #e8dcc4; --edge: #b9a67f; --gold: #8a6a2f; }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body {
    display: grid; place-items: center; padding: 24px;
    background: radial-gradient(ellipse at 50% 30%, #1d1a17 0%, #0b0a09 70%);
    font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
  }
  .card {
    width: min(27rem, 100%); padding: 3rem 2.5rem;
    background: linear-gradient(170deg, var(--card), #dccfb2);
    color: var(--ink); border: 1px solid var(--edge);
    box-shadow: 0 2rem 4rem rgba(0,0,0,.65), inset 0 0 0 6px rgba(255,255,255,.22);
    text-align: center;
  }
  .rule { width: 3rem; height: 1px; margin: 1.4rem auto; background: var(--gold); }
  h1 { margin: 0; font-size: 1.05rem; font-weight: 500; letter-spacing: .34em; text-transform: uppercase; }
  p { margin: 0; font-size: .92rem; line-height: 1.65; font-style: italic; opacity: .78; }
  label { display: block; margin: 2rem 0 .6rem; font-size: .66rem; letter-spacing: .22em; text-transform: uppercase; opacity: .6; font-style: normal; }
  input {
    width: 100%; padding: .7rem .85rem; font: inherit; font-size: 1rem; text-align: center;
    letter-spacing: .18em; color: var(--ink);
    background: rgba(255,255,255,.4); border: 1px solid var(--edge); border-radius: 0;
  }
  input:focus { outline: none; border-color: var(--gold); background: rgba(255,255,255,.62); }
  button {
    width: 100%; margin-top: 1rem; padding: .7rem; font: inherit;
    font-size: .68rem; letter-spacing: .24em; text-transform: uppercase;
    color: var(--card); background: var(--ink); border: 0; cursor: pointer;
  }
  button:hover { background: #2e241b; }
  .wrong { margin-top: 1.2rem; font-size: .74rem; letter-spacing: .1em; color: #7d2b20; font-style: normal; }
</style>
</head><body>
  <form class="card" method="POST" action="/__invitation">
    <h1>Veyle House</h1>
    <div class="rule"></div>
    <p>The family requests your presence on the evening of the thirteenth. Admittance by the word on the reverse of this card.</p>
    <label for="w">The word</label>
    <input id="w" name="word" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus />
    <button type="submit">Present the card</button>
    ${wrong ? '<p class="wrong">That is not the word.</p>' : ''}
  </form>
</body></html>`;
  return new Response(html, {
    status: wrong ? 401 : 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      // The door is never cached, or a stale copy of it locks the house.
      'cache-control': 'no-store',
    },
  });
}

export default async function middleware(request: Request): Promise<Response> {
  const secret = process.env.GAME_PASSWORD;

  // No word set: the house is open. This is the local-development path.
  if (!secret) return new Response(null, { headers: { 'x-middleware-next': '1' } });

  const expected = await digest(secret);
  const url = new URL(request.url);

  // Presenting the card.
  if (url.pathname === '/__invitation' && request.method === 'POST') {
    const form = await request.formData();
    const word = String(form.get('word') ?? '').trim();
    if (!same(await digest(word), expected)) return invitation(true);

    return new Response(null, {
      status: 303,
      headers: {
        location: '/',
        'set-cookie': `${COOKIE}=${expected}; Path=/; Max-Age=${THIRTY_DAYS}; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }

  const cookie = request.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);

  if (cookie && same(cookie, expected)) {
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  return invitation(false);
}
