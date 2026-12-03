// Worker dựng bản nhạc (D-63): lượng tử + VexFlow engrave chạy ở đây để không chặn giao diện. Một yêu cầu một lần trả lời.
// Phông SMuFL người dùng (T-94): đọc bằng fontkit (nạp lười, chỉ khi có phông) rồi đăng ký vào bảng glyph; đệm theo id tài nguyên.
import { buildNotation, type NotationRequest, type UserMusicFont } from '../lib/notation/buildNotation.ts';

export type NotationIn = { id: number; req: NotationRequest };
export type NotationOut = { id: number; layout?: ReturnType<typeof buildNotation>; error?: string };

const fonts = new Map<string, Promise<UserMusicFont>>();
function userFont(f: NonNullable<NotationRequest['font']>): Promise<UserMusicFont> {
  let p = fonts.get(f.id);
  if (!p) {
    p = (async () => {
      const [{ readUserFont, registerUserFont }, fk] = await Promise.all([import('../lib/notation/userFont.ts'), import('fontkit')]);
      const r = readUserFont(fk as unknown as { create(b: Uint8Array): unknown }, f.id, f.bytes);
      registerUserFont(r);
      return { family: r.family, missing: r.missing.length };
    })();
    fonts.set(f.id, p);
    p.catch(() => fonts.delete(f.id));
  }
  return p;
}

self.onmessage = async (e: MessageEvent<NotationIn>) => {
  const { id, req } = e.data;
  try {
    const user = req.font && req.props.musicFont === 'USER' ? await userFont(req.font) : undefined;
    (self as unknown as Worker).postMessage({ id, layout: buildNotation({ ...req, font: undefined }, user) } satisfies NotationOut);
  } catch (err) {
    const code = (err as { code?: unknown })?.code;
    (self as unknown as Worker).postMessage({ id, error: typeof code === 'string' ? code : err instanceof Error ? err.message : String(err) } satisfies NotationOut);
  }
};
