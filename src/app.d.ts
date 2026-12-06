declare namespace App {
	interface PageData {
		shareOrigin: string;
	}
}

declare module '@gouch/to-title-case' {
	export function toTitleCase(value: string): string;
}
