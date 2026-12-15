// Photos for the side panel of the login and register pages (static/images/auth/, portrait).
const AUTH_IMAGES = [
	'blues-singer',
	'electric-guitar',
	'guitar-and-turntable',
	'hollow-body-guitar',
	'keyboard-band',
	'keyboard-stage-lights',
	'synth-sunset'
].map((name) => `/images/auth/${name}.jpg`);

/**
 * A random side-panel photo. Call it from a server load (+page.server.ts), not a component or a
 * universal load: only a server load's result is sent to the browser, so both render the same photo.
 */
export function randomAuthImage(): string {
	return AUTH_IMAGES[Math.floor(Math.random() * AUTH_IMAGES.length)];
}
