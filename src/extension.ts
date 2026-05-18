import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';


/**
 * Entry point of the extension.
 * Registers the command that generates a Twig template.
 *
 * @param context VS Code extension context
 */
export function activate(context: vscode.ExtensionContext) {

	const disposable = vscode.commands.registerCommand(
		'symfony-twig-template-generator.createTwigTemplate',
		async () => {

			const editor = vscode.window.activeTextEditor;

			if (!editor) {
				vscode.window.showErrorMessage('No active editor');
				return;
			}

			const selection = editor.document.getText(editor.selection).trim();

			if (!selection) {
				vscode.window.showErrorMessage('No text selected');
				return;
			}

			const workspaceFolders = vscode.workspace.workspaceFolders;

			if (!workspaceFolders) {
				vscode.window.showErrorMessage('No workspace opened');
				return;
			}

			const basePath = workspaceFolders[0].uri.fsPath;

			const twigPath = selection.replace('.html.twig', '');

			const fullPath = path.join(
				basePath,
				'templates',
				`${twigPath}.html.twig`
			);

			if (fs.existsSync(fullPath)) {
				vscode.window.showWarningMessage('Twig template already exists');
				return;
			}

			fs.mkdirSync(path.dirname(fullPath), { recursive: true });
			
			const content = `{% extends 'base.html.twig' %}

{% block body %}

{% endblock %}
			`;

			fs.writeFileSync(fullPath, content, 'utf-8');

			const config = vscode.workspace.getConfiguration('symfonyTwigTemplateGenerator');

			const openDirectly = config.get<boolean>('openDirectly', true);

			if (openDirectly) {
				await vscode.window.showTextDocument(vscode.Uri.file(fullPath), {
					preview: false,
					viewColumn: vscode.ViewColumn.Active
				});
			}

			vscode.window.showInformationMessage(
				`Twig template created: ${twigPath}.html.twig`
			);
		}
	);

	context.subscriptions.push(disposable);
}

export function deactivate() {}
