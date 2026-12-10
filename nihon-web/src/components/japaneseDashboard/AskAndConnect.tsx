import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { japaneseDashboardEn as allText } from "../../i18n/japaneseDashboard/en";
import { useInboxSummary } from "../../lib/inbox";

// Ask the study assistant a question, or go to messages and support, with their unread counts.

const text = allText.ask;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

export function AskAndConnect({ className = "" }: { className?: string }) {
  const navigate = useNavigate();
  const inbox = useInboxSummary();
  const [question, setQuestion] = useState("");
  const ask = (event: FormEvent) => { event.preventDefault(); const typed = question.trim(); navigate(typed ? `/assistant?q=${encodeURIComponent(typed)}` : "/assistant"); };
  const links = [
    { href: "/messages", icon: "💬", ...text.messages, unread: inbox?.direct ?? 0 },
    { href: "/support", icon: "🛟", ...text.support, unread: inbox?.support ?? 0 },
  ];
  return <section aria-labelledby="community-heading" className={`notice-sheet min-w-0 p-4 pt-6 sm:p-5 sm:pt-7 ${className}`}>
    <h2 id="community-heading" className="text-xl font-black">{text.heading}</h2>
    <form onSubmit={ask} className="mt-3 rounded-xl bg-indigo-50 p-3">
      <label className="block text-sm font-bold text-indigo-950"><span aria-hidden="true">🤖 </span>{text.assistant}
        <span className="mt-2 flex gap-2"><input value={question} onChange={event => setQuestion(event.target.value)} maxLength={1000} placeholder={text.placeholder}
          className="min-w-0 flex-1 rounded-xl border border-indigo-200 bg-white px-3 py-2 font-normal text-gray-900 focus-visible:outline-2 focus-visible:outline-indigo-600" />
          <button className="rounded-xl bg-indigo-700 px-4 py-2 font-bold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">{text.submit}</button></span>
      </label>
    </form>
    <ul className="mt-2 divide-y divide-gray-100">{links.map(link => <li key={link.href}>
      <Link to={link.href} className={`flex items-center justify-between gap-3 py-2.5 ${focus}`}>
        <span><span className="font-bold"><span aria-hidden="true">{link.icon} </span>{link.title}</span><span className="block text-sm text-gray-500">{link.detail}</span></span>
        {link.unread > 0 ? <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-sm font-bold text-white">{text.newCount(link.unread)}</span> : <span aria-hidden="true" className="text-emerald-600">→</span>}
      </Link>
    </li>)}</ul>
  </section>;
}
