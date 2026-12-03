/**
 * The front door.
 *
 * Vercel's own Password Protection is a Pro feature; this is the free gate that
 * stands in for it, and the thing worth testing is not that it renders but that
 * it *withholds*. A visitor without the word must not receive the bundle, the
 * models or the audio — not merely be shown a screen over them.
 */

import { describe, it, expect, afterEach } from 'vitest';
import middleware, { config } from '../middleware';

const PASSED = (r: Response): boolean => r.headers.get('x-middleware-next') === '1';

function present(word: string): Request {
  const body = new FormData();
  body.set('word', word);
  return new Request('https://veyle.example/__invitation', { method: 'POST', body });
}

async function admitted(): Promise<string> {
  const r = await middleware(present('olympus'));
  return (r.headers.get('set-cookie') ?? '').split(';')[0]!;
}

afterEach(() => {
  delete process.env.GAME_PASSWORD;
});

/**
 * Vercel decides which requests reach the middleware at all, from
 * `config.matcher`. Calling middleware() directly cannot see that, so the
 * first version of this gate shipped with `/__invitation` excluded from its
 * own matcher: the POST carrying the word never reached the code that checks
 * it, the cookie was never set, and nobody could get in. These tests run the
 * matcher first, the way the platform does.
 */
function reaches(pathname: string): boolean {
  return config.matcher.some((pattern) => new RegExp(`^${pattern}$`).test(pathname));
}

describe('the matcher', () => {
  it('lets the card’s own endpoint through to the middleware', () => {
    // If this is ever false the door cannot be opened by anybody, and every
    // other test in this file still passes.
    expect(reaches('/__invitation')).toBe(true);
  });

  it('guards the page, the bundle, the models and the audio', () => {
    for (const path of ['/', '/index.html', '/assets/index-abc123.js', '/audio/soiree.webm']) {
      expect(reaches(path), path).toBe(true);
    }
  });

  it('does not bother with the favicon', () => {
    expect(reaches('/favicon.ico')).toBe(false);
  });
});

describe('the invitation', () => {
  it('stands open when no word is set, which is how local development works', async () => {
    expect(PASSED(await middleware(new Request('https://veyle.example/')))).toBe(true);
  });

  it('shows a stranger the card instead of the game', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    const r = await middleware(new Request('https://veyle.example/'));
    expect(PASSED(r)).toBe(false);
    expect(await r.text()).toContain('Veyle House');
  });

  it('does not send a stranger the models or the audio either', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    for (const path of ['/assets/statue-a1b2c3.glb', '/audio/soiree.webm', '/index.html']) {
      expect(PASSED(await middleware(new Request(`https://veyle.example${path}`)))).toBe(false);
    }
  });

  it('refuses the wrong word, and says so', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    const r = await middleware(present('sennaar'));
    expect(r.status).toBe(401);
    expect(await r.text()).toContain('not the word');
  });

  it('admits the right one', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    const r = await middleware(present('olympus'));
    expect(r.status).toBe(303);
    expect(r.headers.get('location')).toBe('/');
  });

  it('never writes the word into the cookie it hands back', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    const cookie = (await middleware(present('olympus'))).headers.get('set-cookie') ?? '';
    expect(cookie).not.toContain('olympus');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('then lets that visitor in, even with other cookies alongside', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    const mine = await admitted();
    const r = await middleware(
      new Request('https://veyle.example/', { headers: { cookie: `theme=dark; ${mine}` } }),
    );
    expect(PASSED(r)).toBe(true);
  });

  it('does not accept a cookie somebody made up', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    for (const value of ['veyle_invitation=deadbeef', 'veyle_invitation=', 'veyle_invitation=olympus']) {
      expect(PASSED(await middleware(new Request('https://veyle.example/', { headers: { cookie: value } })))).toBe(
        false,
      );
    }
  });

  it('stops admitting the old cookie once the word is changed', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    const old = await admitted();
    process.env.GAME_PASSWORD = 'sennaar';
    const r = await middleware(new Request('https://veyle.example/', { headers: { cookie: old } }));
    expect(PASSED(r)).toBe(false);
  });

  it('never lets a browser cache the door', async () => {
    process.env.GAME_PASSWORD = 'olympus';
    const r = await middleware(new Request('https://veyle.example/'));
    expect(r.headers.get('cache-control')).toBe('no-store');
  });
});
