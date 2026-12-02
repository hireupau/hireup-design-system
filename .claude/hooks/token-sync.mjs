#!/usr/bin/env node
/*
 * Keeps code → design file / claude.ai in step.
 *
 * PostToolUse (Edit|Write|MultiEdit): when Claude edits src/tokens/tokens.css
 *   or src/theme/theme.json, tell Claude to run `/sync code` once the current
 *   request is done (after regenerating tokens for a theme edit).
 * UserPromptSubmit: when tokens.css or component code changed outside Claude
 *   (an editor, git) since the last sync, tell Claude so it can offer a sync.
 *
 * Output is context for Claude only; it never blocks anything.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

function say(event, text) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: text } }));
}

function unsynced() {
  try {
    execFileSync('node', ['scripts/tokens.mjs', 'check-code'], { cwd: root, stdio: 'pipe' });
    return null;
  } catch (err) {
    return String(err.stdout ?? '').trim() || null;
  }
}

if (input.hook_event_name === 'PostToolUse') {
  const path = String(input.tool_input?.file_path ?? '');
  if (path.endsWith('src/theme/theme.json')) {
    say(
      'PostToolUse',
      'The theme choices changed. Run `npm run theme -- generate` now so tokens.css follows them, then, when the user\'s request is finished, ' +
        'run /sync code to push the result to the design file and the claude.ai design system. Skip the /sync if you are already inside one.',
    );
  } else if (path.endsWith('src/tokens/tokens.css')) {
    say(
      'PostToolUse',
      'Design tokens in code just changed. When the user\'s current request is finished, run the `sync` skill with source `code` ' +
        '(/sync code) to push the change to the design file and the claude.ai design system. Skip this if you are already inside a /sync run.',
    );
  }
} else if (input.hook_event_name === 'UserPromptSubmit') {
  const prompt = String(input.prompt ?? '');
  if (!prompt.trimStart().startsWith('/sync')) {
    const what = unsynced();
    if (what) {
      say(
        'UserPromptSubmit',
        `Code has changes not yet synced to the design file and the claude.ai design system (${what}). ` +
          'After handling this message, mention it in one line and offer to run /sync code.',
      );
    }
  }
}
