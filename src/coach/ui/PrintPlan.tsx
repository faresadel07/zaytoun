import { EXERCISE_BY_ID } from '../exercises';
import { dayMacros } from '../meals';
import type { CoachState } from '../store';
import { DAYS, inOrder, mealTitle, portionText, sideText, slotName, useL } from './helpers';

/** Only visible on paper: the whole week, food and training, in one document. */
export default function PrintPlan({ s }: { s: CoachState }) {
  const { ar, l } = useL();
  return (
    <div className="coach-print hidden">
      <h1>{l('My week, Zaytoun', 'أسبوعي، زيتون')}</h1>
      {s.week.map((d) => {
        const t = dayMacros(d);
        return (
          <section key={d.weekday}>
            <h2>{DAYS[d.weekday][ar ? 1 : 0]} <small>{l(`${Math.round(t.kcal)} kcal, ${Math.round(t.protein)} g protein`, `${Math.round(t.kcal)} سعرة، ${Math.round(t.protein)} غ بروتين`)}</small></h2>
            <table><tbody>
              {inOrder(d.meals, s.profile.ramadan).map((m) => (
                <tr key={m.slot}><th>{slotName(m.slot, l, s.profile.ramadan)}</th><td><strong>{mealTitle(m, ar)}</strong><br />{[portionText(m.portion, ar), ...m.sides.map((x) => sideText(x, ar))].join(ar ? '، ' : ', ')}</td></tr>
              ))}
            </tbody></table>
          </section>
        );
      })}
      {s.training.sessions.map((x) => (
        <section key={`t${x.weekday}`}>
          <h2>{DAYS[x.weekday][ar ? 1 : 0]}{ar ? '، ' : ', '}{x.name[ar ? 1 : 0]}</h2>
          <table><tbody>
            {x.items.map((i) => { const e = EXERCISE_BY_ID.get(i.id); return <tr key={i.id}><td><strong>{ar ? e?.ar : e?.en}</strong></td><td><bdi dir="ltr">{i.sets} × {i.low}-{i.high}</bdi></td><td style={{ width: '45%' }} /></tr>; })}
          </tbody></table>
        </section>
      ))}
    </div>
  );
}
