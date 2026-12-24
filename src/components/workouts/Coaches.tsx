import { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { useL } from '../../coach/ui/helpers';
import { FITNESS_COACHES, FOCUS_LABEL_AR, FOCUS_LABEL_EN } from '../../data/fitness-coaches';
import { NIPPARD_VIDEOS, type NippardVideo } from '../../data/nippard-videos';
import { Sheet } from '../Sheet';

export default function Coaches() {
  const { ar, l } = useL();
  const [open, setOpen] = useState<NippardVideo | null>(null);
  return (
    <div>
      <h2 className="text-xl font-semibold">{l('Training videos by Jeff Nippard', 'فيديوهات تمرين من جيف نيبارد')}</h2>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
        {NIPPARD_VIDEOS.map((v) => (
          <li key={v.id}>
            <button type="button" onClick={() => setOpen(v)} className="group block w-full text-start">
              <span className="relative block aspect-video overflow-hidden bg-ink-900"><img src={`https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" /><span className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center bg-white text-[#13110F]"><Play className="h-5 w-5 fill-current" /></span></span></span>
              <span className="mt-2.5 block text-[16px] font-semibold leading-snug group-hover:text-sage-600">{ar ? v.titleAr : v.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <h2 className="mt-14 text-xl font-semibold">{l('Coaches who cite their sources', 'مدربون يعتمدون على الأبحاث')}</h2>
      <ul className="mt-4 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
        {FITNESS_COACHES.map((c) => (
          <li key={c.id} className="border-t border-ink-100"><a href={c.url} target="_blank" rel="noopener noreferrer" className="group flex min-h-16 items-center justify-between gap-4 py-3"><span><span className="block text-[17px] font-semibold group-hover:text-sage-600"><bdi>{c.name}</bdi></span><span className="text-[14px] text-ink-500">{ar ? FOCUS_LABEL_AR[c.focus] : FOCUS_LABEL_EN[c.focus]}</span></span><ExternalLink className="h-4 w-4 flex-none text-ink-400" /></a></li>
        ))}
      </ul>
      {open && (
        <Sheet title={ar ? open.titleAr : open.title} onClose={() => setOpen(null)}>
          <iframe src={`https://www.youtube-nocookie.com/embed/${open.videoId}?autoplay=1&rel=0`} title={open.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="aspect-video w-full bg-ink-900" />
          <p className="mt-4 text-[16px] leading-relaxed">{ar ? open.blurbAr : open.blurb}</p>
        </Sheet>
      )}
    </div>
  );
}
