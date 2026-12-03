import { BrushLink, Pill } from '@/components/kit/Actions';
import { fastenerKinds } from '@/components/kit/Fastener';
import { Hand, Paper } from '@/components/kit/Paper';
import { PhotoPrint } from '@/components/kit/PhotoPrint';
import { SectionHead } from '@/components/kit/SectionHead';
import { SiteNav } from '@/components/SiteNav';

/**
 * Every primitive on one sheet, for building and reviewing — the code twin
 * of the Figma "2D Components" frame. Not linked from the site. The copy here
 * is specimen text describing the kit itself, not site content.
 */
export function Kit() {
  return (
    <>
      <meta name="robots" content="noindex" />
      <SiteNav />
      <main id="main" className="flex flex-col gap-(--section-gap) pt-12 pb-32">
        <section className="wrap">
          <SectionHead
            title="Primitives"
            line="The paper world the whole site is built from."
            kicker="Kit"
          />
          <div className="mt-12 grid gap-12 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="grid gap-6">
              <p className="font-title text-head leading-none">Patrick Hand — section titles</p>
              <p className="font-title text-lead text-slate">Slate second line, large only</p>
              <p className="copy">
                Archivo for the text face: navigation, body copy and anything read at length.
              </p>
              <p className="copy text-muted">Muted text at reading size uses the lighter slate.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Pill href="#">LinkedIn</Pill>
              <Pill href="#" tone="primary">
                Download CV
              </Pill>
            </div>
          </div>
        </section>

        <section className="wrap">
          <SectionHead title="Photo prints" line="One print, five ways to pin it." />
          <div className="mt-14 grid gap-x-10 gap-y-16 rounded-[4px] bg-board p-[clamp(1.25rem,3vw,2.5rem)] md:grid-cols-2">
            {fastenerKinds.map((kind, i) => (
              <PhotoPrint
                key={kind}
                title="Project title"
                meta="Mobile app · 2024"
                note={`No. 0${i + 1}`}
                fastener={kind}
                tilt={i % 2 === 0 ? -0.6 : 0.8}
                to="/works"
              />
            ))}
          </div>
        </section>

        <section className="wrap grid place-items-center">
          <Paper
            ruled
            taped
            tilt={1.5}
            className="w-full max-w-[760px] px-6 pt-[86px] pb-10 sm:pr-14 sm:pl-[102px]"
          >
            <Hand className="text-[1.625rem] text-paper-ink-soft">hey you,</Hand>
            <Hand className="text-[clamp(1.625rem,1.2rem+1vw,2.125rem)]">
              Handwriting in Patrick Hand sits on the ruled lines, one line per rule.
            </Hand>
            <Hand soft className="text-[clamp(1.625rem,1.2rem+1vw,2.125rem)]">
              The second voice is the same hand in a lighter ink.
            </Hand>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-6">
              <BrushLink to="/about" className="-ml-4">
                Read about me
              </BrushLink>
              <Hand className="rotate-4 text-[2.25rem]">— Brama</Hand>
            </div>
          </Paper>
        </section>
      </main>
    </>
  );
}
