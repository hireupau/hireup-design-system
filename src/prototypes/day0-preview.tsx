/*
 * The locked client preview (Figma: Slide up modal - profile): a full-screen
 * modal shown before the worker is approved. Shared by the Day 0 dashboard and
 * the Day 0 Explore page.
 */
import { Button, Chip, ChipGroup, Sheet, KeyValueList, Tag } from '../index';
import type { Client } from './day0-explore';
import { useModal } from './inlife-clients';
import { I } from './shared';

const IMG = '/prototypes/day0/';

/* ── Locked client preview (slide-up) ────────────────────────────────── */

export function ClientPreview({ client, onClose }: { client: Client | null; onClose: () => void }) {
  const who = client?.initials ?? 'L.G.';
  const where = client?.suburb ?? 'Leichhardt';
  const { close, root } = useModal(onClose);
  return (
    <Sheet.Root {...root}>
      <Sheet.Content closeLabel="Close client preview" aria-label="Client preview">
        <div className="d0-sheet-body">
          <header className="d0-sheet-head">
            <h2 className="d0-sheet-name">{who}</h2>
            <p className="d0-sheet-meta">Managed by a family member · 30 Hireup bookings since January 2027</p>
            <div className="d0-sheet-tags">
              <Tag tone="muted">No support workers yet</Tag>
              <Tag tone="success">Looking for new workers</Tag>
            </div>
            <ul className="d0-sheet-facts">
              <li>
                <I.person size={14} /> Female
              </li>
              <li>
                <I.cake size={14} /> 25–35 years old
              </li>
              <li>
                <I.speech size={14} /> English
              </li>
              <li>
                <I.pin size={14} /> {where}
              </li>
            </ul>
          </header>
          <div className="d0-sheet-grid">
            <div className="d0-sheet-main">
              <section>
                <h3 className="d0-sheet-h">About</h3>
                <div className="d0-locked" aria-hidden>
                  <p>Lily is in her mid-20s and lives in Leichhardt with her cat Tom. She’s got a great sense of humour and loves being outside. She paints, she’s obsessed with Queen, and on a quiet night in she’ll usually have a crime show or a sci-fi movie on.</p>
                  <p>She uses a wheelchair and needs a hand with personal care, meals and things around the house. Lily has epilepsy, so it’s really important that whoever works with her knows what to do if she has a seizure.</p>
                  <p>What she really wants is to get out more: shopping, the movies, seeing her friends. She’s also hoping to start TAFE this year.</p>
                </div>
                <p className="ds-visually-hidden">Details are hidden until you complete your checklist.</p>
              </section>
              <section>
                <h3 className="d0-sheet-h">Support required</h3>
                <p className="pg-label">General support</p>
                <ChipGroup>
                  <Chip icon={<I.wheelchair />}>Wheelchair support</Chip>
                  <Chip icon={<I.bath />}>Personal care and hygiene</Chip>
                  <Chip icon={<I.house />}>Help around the house</Chip>
                  <Chip icon={<I.car />}>Transport</Chip>
                  <Chip icon={<I.community />}>Out in the community</Chip>
                </ChipGroup>
                <p className="pg-label">Specialised support</p>
                <ChipGroup>
                  <Chip icon={<I.warning />}>Epilepsy or seizures</Chip>
                  <Chip icon={<I.community />}>Behaviour management</Chip>
                  <Chip icon={<I.meal />}>Mealtime management</Chip>
                </ChipGroup>
              </section>
              <section className="d0-locked" aria-hidden>
                <h3 className="d0-sheet-h">My NDIS support goals</h3>
                <div className="pg-tiles d0-mini-tiles">
                  {['Study and work', 'Health and wellbeing', 'Building independence'].map((g) => (
                    <div key={g} className="d0-mini-tile">
                      {g}
                    </div>
                  ))}
                </div>
              </section>
              <section className="d0-locked" aria-hidden>
                <h3 className="d0-sheet-h">Personal values</h3>
                <ChipGroup>
                  {['Patient', 'Empathetic', 'Easy-going', 'Organised', 'Reliable'].map((v) => (
                    <Chip key={v}>{v}</Chip>
                  ))}
                </ChipGroup>
                <h3 className="d0-sheet-h">Interests</h3>
                <ChipGroup>
                  {['Gardening', 'Cats', 'Painting'].map((v) => (
                    <Chip key={v}>{v}</Chip>
                  ))}
                </ChipGroup>
              </section>
            </div>
            <aside className="d0-sheet-side">
              <img src={`${IMG}client-locked.png`} alt="Photo hidden until you complete your checklist" className="d0-sheet-photo" />
              <div className="d0-sheet-quote d0-locked" aria-hidden>
                {who} loves spending time with her cat Tom, being outdoors and her favourite artist is Queen.
              </div>
              <div className="d0-card d0-sheet-box d0-locked" aria-hidden>
                <h4>Availability</h4>
                <KeyValueList items={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, k) => ({ label: d, value: k % 2 ? 'N/A' : '9:00am - 5:00pm' }))} />
              </div>
              <div className="d0-card d0-sheet-box d0-locked" aria-hidden>
                <h4>Other preferences</h4>
                <KeyValueList variant="strong" items={[{ label: 'Ok with smoking?', value: 'No' }, { label: 'Ok with pets?', value: 'Yes' }]} />
              </div>
            </aside>
          </div>
        </div>
        <div className="d0-unlock">
          <h2 className="d0-unlock-title">Unlock the full client profile</h2>
          <p>You’re seeing a preview. Upload your documents and finish your profile to see full client details and start connecting.</p>
          <Button
            variant="primary"
            onClick={() => {
              close();
              setTimeout(() => document.querySelector<HTMLElement>('[data-tour="checklist"]')?.focus(), 300);
            }}
          >
            Complete checklist
          </Button>
        </div>
      </Sheet.Content>
    </Sheet.Root>
  );
}

