"use client";

import { useActionState, useTransition, useState } from "react";
import {
  cancelInviteAction, inviteClient, reassignClientAction, updateClientAction, type ActionResult,
} from "@/app/(portal)/method/clients/actions";
import { Icon } from "./Icon";

const STAGES = ["Single", "Dating", "Couple"];
const IDENTITIES = ["Ready", "Believer"];

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return (
    <div className={"form-msg" + (state.ok ? "" : " err")} role={state.ok ? "status" : "alert"}>
      {state.ok ? state.message : state.error}
    </div>
  );
}

/** Coach invites a client by email. */
export function InviteForm() {
  const [state, action, pending] = useActionState(inviteClient, null);
  const [stage, setStage] = useState("Single");
  const couple = stage === "Couple";
  return (
    <form action={action} className="card invite">
      <div className="card-h">
        <h2 className="h-s">Invite a client</h2>
        <span className="muted sm">{couple ? "Both partners get an email. They join the Couples Program as a linked couple." : "They get an email to create their account."}</span>
      </div>
      <div className="invite-f">
        <label>{couple ? "Partner 1 name" : "Name"}<input name="name" required maxLength={120} autoComplete="off" /></label>
        <label>{couple ? "Partner 1 email" : "Email"}<input name="email" type="email" required maxLength={254} autoComplete="off" /></label>
        <label>Stage<select name="stage" value={stage} onChange={(e) => setStage(e.target.value)}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <button type="submit" className="btn btn-p" disabled={pending}><Icon name="plus" size={16} /> {pending ? "Sending…" : couple ? "Invite couple" : "Send invite"}</button>
        {couple && (
          <>
            <label>Partner 2 name<input name="partnerName" required maxLength={120} autoComplete="off" /></label>
            <label>Partner 2 email<input name="partnerEmail" type="email" required maxLength={254} autoComplete="off" /></label>
          </>
        )}
      </div>
      <Result state={state} />
    </form>
  );
}

/** Cancels a pending invitation. */
export function CancelInvite({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <span className="cancel-inv">
      <button type="button" className="lnk" disabled={pending} onClick={() => {
        if (!confirm("Cancel this invitation?")) return;
        start(async () => {
          const r = await cancelInviteAction(id);
          setError(r.ok ? "" : r.error);
        });
      }}>{pending ? "Cancelling…" : "Cancel"}</button>
      {error && <span className="form-msg err">{error}</span>}
    </span>
  );
}

/** Coach sets stage, current lesson, identity and a note. */
export function ClientSettingsForm({ id, stage, currentLesson, identity, note, lessons }: {
  id: string; stage: string; currentLesson: number; identity: string; note: string | null; lessons: { n: number; title: string }[];
}) {
  const [state, action, pending] = useActionState(updateClientAction.bind(null, id), null);
  return (
    <form action={action} className="card settings">
      <div className="card-h"><h2 className="h-s">Coaching</h2></div>
      <label>Stage<select name="stage" defaultValue={stage}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label>Current lesson
        <select name="currentLesson" defaultValue={currentLesson}>
          {lessons.map((l) => <option key={l.n} value={l.n}>{String(l.n).padStart(2, "0")} · {l.title}</option>)}
        </select>
      </label>
      <label>Identity<select name="identity" defaultValue={identity}>{IDENTITIES.map((s) => <option key={s} value={s}>Timaci {s}</option>)}</select></label>
      <label>Coach note<textarea name="note" rows={3} maxLength={500} defaultValue={note ?? ""} /></label>
      <button type="submit" className="btn btn-k" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
      <Result state={state} />
    </form>
  );
}

/** Admin moves a client to another coach. */
export function ReassignForm({ id, coachUserId, coaches }: { id: string; coachUserId: string; coaches: { userId: string; name: string | null; email: string | null }[] }) {
  const [state, action, pending] = useActionState(reassignClientAction.bind(null, id), null);
  return (
    <form action={action} className="card settings">
      <div className="card-h"><h2 className="h-s">Assigned coach</h2><span className="pill pill-o">Admin</span></div>
      <label>Coach
        <select name="coachUserId" defaultValue={coachUserId}>
          {!coaches.some((c) => c.userId === coachUserId) && <option value={coachUserId}>Unknown coach</option>}
          {coaches.map((c) => <option key={c.userId} value={c.userId}>{c.name || c.email || c.userId}</option>)}
        </select>
      </label>
      <button type="submit" className="btn btn-k" disabled={pending}>{pending ? "Moving…" : "Reassign"}</button>
      <Result state={state} />
    </form>
  );
}
