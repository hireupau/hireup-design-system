import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const root = import.meta.dirname;

/** Dev-only endpoint for the theme sheet's Save button: writes theme.json and regenerates tokens.css. */
function themeSave(): Plugin {
  return {
    name: 'theme-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__theme', (req, res) => {
        if (req.method !== 'POST') return void ((res.statusCode = 405), res.end());
        let body = '';
        req.on('data', (chunk) => (body += chunk));
        req.on('end', () => {
          try {
            const { choices, drop = [] } = JSON.parse(body);
            const file = resolve(root, '.sync/theme-choices.json');
            writeFileSync(file, JSON.stringify(choices));
            const args = ['scripts/theme.mjs', 'choices', file, ...(drop.length ? ['--drop', drop.join(',')] : ['--keep'])];
            execFile('node', args, { cwd: root }, (err, stdout, stderr) => {
              res.statusCode = err ? 500 : 200;
              res.end(err ? stderr || err.message : `Saved. ${stdout.trim().split('\n').pop()} Run /sync code to push it to the design file and claude.ai.`);
            });
          } catch (err) {
            res.statusCode = 400;
            res.end(String(err));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), themeSave()],
  build: {
    rollupOptions: {
      input: {
        docs: resolve(root, 'index.html'),
        stickerSheet: resolve(root, 'sticker-sheet.html'),
        theme: resolve(root, 'theme.html'),
        dashboard: resolve(root, 'dashboard.html'),
        bookings: resolve(root, 'bookings.html'),
        profile: resolve(root, 'profile.html'),
        messages: resolve(root, 'messages.html'),
        onboarding: resolve(root, 'onboarding.html'),
        day0: resolve(root, 'day0.html'),
        profileNew: resolve(root, 'profile-new.html'),
        bookingsNew: resolve(root, 'bookings-new.html'),
        exploreNew: resolve(root, 'explore-new.html'),
        clientOnboarding: resolve(root, 'client-onboarding.html'),
        clientDay0: resolve(root, 'client-day0.html'),
        clientExplore: resolve(root, 'client-explore.html'),
        clientProfile: resolve(root, 'client-profile.html'),
        clientDashboard: resolve(root, 'client-dashboard.html'),
        clientBookings: resolve(root, 'client-bookings.html'),
        clientTeam: resolve(root, 'client-team.html'),
        clientBookingsNew: resolve(root, 'client-bookings-new.html'),
        clientTeamNew: resolve(root, 'client-team-new.html'),
        clientMessagesNew: resolve(root, 'client-messages-new.html'),
        clientMessages: resolve(root, 'client-messages.html'),
        clientProfileLife: resolve(root, 'client-profile-life.html'),
        clientsNew: resolve(root, 'clients-new.html'),
        messagesNew: resolve(root, 'messages-new.html'),
        explore: resolve(root, 'explore.html'),
        clients: resolve(root, 'clients.html'),
      },
    },
  },
});
