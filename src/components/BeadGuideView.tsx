import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PRAYERS } from '../data/prayers';
import { CrossAnchorIcon } from './CrossAnchorIcon';
import { PrayerBeadsVector } from './PrayerBeadsVector';

interface BeadGuideViewProps {
  onStartPrayer: (prayerId: string) => void;
}

export const BeadGuideView: React.FC<BeadGuideViewProps> = ({
  onStartPrayer,
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-tan-50 border border-tan-300 rounded-2xl p-5 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-tan-100 border border-tan-300 flex items-center justify-center shrink-0">
            <CrossAnchorIcon size={36} />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-tan-900">
              How to Pray with Anglican Prayer Beads
            </h1>
            <p className="mt-2 text-sm sm:text-base text-tan-700 leading-relaxed">
              Anglican prayer beads combine thirty-three beads in a simple physical rhythm. Hold your beads comfortably in one hand while tapping Next or clicking any bead on the diagram.
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Labeled Vector Diagram of the Prayer Beads */}
          <div className="lg:col-span-5 rounded-2xl border border-tan-200 bg-[#FFFDF4] dark:bg-[#191714] p-4 flex flex-col items-center justify-center">
            <PrayerBeadsVector labeled className="w-full max-w-[260px] h-auto" />
          </div>

          {/* Step-by-step Explanation Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-tan-200 bg-tan-100/50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-sky-700">
                01. Entrance & Invitatory
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-tan-900">
                Begin at the Cross
              </h2>
              <p className="mt-1.5 text-sm text-tan-700 leading-relaxed">
                Start by holding the Cross at the base of the strand. After the entrance prayer, slide your fingers upward to the single Invitatory bead just below the circle.
              </p>
            </div>

            <div className="rounded-xl border border-tan-200 bg-tan-100/50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-sky-700">
                02. Cruciforms & Weeks
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-tan-900">
                Move Counter-Clockwise
              </h2>
              <p className="mt-1.5 text-sm text-tan-700 leading-relaxed">
                From Cruciform 1 at the bottom of the loop, travel right and upward through Week 1 (seven beads) to Cruciform 2, then around through Cruciform 3, Cruciform 4, and back out through Cruciform 1 and the Invitatory bead to the Cross.
              </p>
            </div>

            <div className="rounded-xl border border-tan-200 bg-tan-100/50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-sky-700">
                03. Pauses & Breath
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-tan-900">
                Linger in Silence
              </h2>
              <p className="mt-1.5 text-sm text-tan-700 leading-relaxed">
                Several prayers invite you to <em className="italic">Pause and Breath</em>, <em className="italic">Pause and Ponder</em>, or keep <em className="italic">Silence</em>. Rest on that bead for as long as you wish before continuing.
              </p>
            </div>

            <div className="rounded-xl border border-tan-200 bg-tan-100/50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-sky-700">
                04. Special Detour
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-tan-900">
                Our Father Line 5
              </h2>
              <p className="mt-1.5 text-sm text-tan-700 leading-relaxed">
                In the Our Father prayer, a dashed barrier sits after Cruciform 3. The booklet walks you through skipping to Cruciform 4, repeating Line 5 across to Cruciform 2, and returning to Cruciform 3.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 pt-5 border-t border-tan-200 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-tan-700">
            Ready to begin? Start with the first prayer or return home to choose.
          </span>
          <button
            type="button"
            onClick={() => onStartPrayer(PRAYERS[0].id)}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open {PRAYERS[0].title}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
