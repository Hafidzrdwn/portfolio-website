import { deleteImages, isSetUp, type Env } from '../../../src/lib/images/cloudinary';
import { isOwnPage } from '../../../src/lib/images/request';
import { askDatabase } from '../../../src/lib/supabase-edge';

// Deletes the pictures no text uses any more. The database only names them to the owner.
export async function onRequestDelete({ request, env }: { request: Request; env: Env }) {
	const authorization = request.headers.get('Authorization');
	if (!isSetUp(env) || !isOwnPage(request) || !authorization) return new Response(null, { status: 403 });
	const unused = await askDatabase<string[]>(env, 'unused_images', {}, authorization);
	if (!unused) return new Response(null, { status: 403 });
	if (unused.length && !((await deleteImages(env, unused)) && (await askDatabase(env, 'forget_images', { forgotten: unused }, authorization)))) return new Response(null, { status: 502 });
	return new Response(null, { status: 204 });
}
