import prettier from 'eslint-config-prettier';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	prettier,
	...svelte.configs['flat/prettier'],
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		},
		rules: {
			// Allow unused vars prefixed with _ (convention for intentionally ignored)
			'@typescript-eslint/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_'
				}
			],
			// Allow any in specific cases
			'@typescript-eslint/no-explicit-any': 'warn'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				parser: ts.parser
			}
		},
		rules: {
			'svelte/valid-compile': 'error',
			// Allow @html for structured data (JSON-LD) - used carefully
			'svelte/no-at-html-tags': 'warn',
			'no-restricted-syntax': [
				'error',
				{
					selector: 'SvelteElement[name.name="img"] > SvelteStartTag > SvelteSpreadAttribute',
					message:
						'Pass explicit attributes (src, alt, ...) to <img> instead of spreading props; Svelte 5 emits inline onload/onerror handlers on spread <img> elements that violate CSP.'
				}
			],
			// Disable rules introduced in eslint-plugin-svelte v3
			'svelte/require-each-key': 'off',
			'svelte/no-navigation-without-resolve': 'off',
			'svelte/no-useless-mustaches': 'off',
			'svelte/prefer-svelte-reactivity': 'off'
		}
	},
	{
		ignores: ['build/', '.svelte-kit/', 'dist/', '.vercel/', 'node_modules/']
	}
);
