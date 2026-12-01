import { submitMessage } from "@/app/actions";

export function MessageForm({ kind }: { kind: "contact" | "partner" }) {
  const partner = kind === "partner";
  return (
    <form action={submitMessage} className="form">
      <input type="hidden" name="kind" value={kind} />
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${kind}-website`}>Leave this empty</label>
        <input id={`${kind}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="two-col">
        <div className="field">
          <label htmlFor={`${kind}-name`}>Your name</label>
          <input id={`${kind}-name`} name="name" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor={`${kind}-email`}>Email</label>
          <input id={`${kind}-email`} name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <div className="two-col">
        <div className="field">
          <label htmlFor={`${kind}-org`}>{partner ? "Company or organization" : "Organization (optional)"}</label>
          <input id={`${kind}-org`} name="organization" required={partner} autoComplete="organization" />
        </div>
        <div className="field">
          <label htmlFor={`${kind}-phone`}>Phone (optional)</label>
          <input id={`${kind}-phone`} name="phone" type="tel" autoComplete="tel" />
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${kind}-message`}>{partner ? "How would you like to partner with us?" : "Message"}</label>
        <textarea id={`${kind}-message`} name="message" required />
      </div>
      <button className="btn btn-navy" type="submit" style={{ alignSelf: "flex-start" }}>
        {partner ? "Send partnership enquiry" : "Send message"}
      </button>
    </form>
  );
}
