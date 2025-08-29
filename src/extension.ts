import * as vscode from 'vscode';
import { LanguageClient, Executable, LanguageClientOptions } from 'vscode-languageclient/node';

let client: LanguageClient;

export function activate(context: vscode.ExtensionContext) {
    const { execSync } = require('child_process');
    let stackyLspPath: string;
    try {
        stackyLspPath = execSync('which stacky-lsp').toString().trim();
        if (!stackyLspPath) {
            throw new Error('stacky-lsp not found');
        }
    } catch (e) {
        vscode.window.showErrorMessage('stacky-lsp binary not found. Please run `cargo install stacky-lsp` and ensure it is in your PATH.');
        return;
    }

    const serverOptions: Executable = {
        command: stackyLspPath
    };

    // Options to control the language client
    const clientOptions: LanguageClientOptions = {
        // Register the server for Stacky documents
        documentSelector: [{ scheme: 'file', language: 'stacky' }],
        synchronize: {
            // Notify the server about file changes to '.stacky' files
            fileEvents: vscode.workspace.createFileSystemWatcher('**/*.stacky')
        }
    };

    // Create the language client and start the client.
    client = new LanguageClient(
        'stackyLanguageServer',
        'Stacky Language Server',
        serverOptions,
        clientOptions
    );

    // Start the client. This will also launch the server
    client.start();
}

export function deactivate(): Thenable<void> | undefined {
    if (!client) {
        return undefined;
    }
    return client.stop();
}
