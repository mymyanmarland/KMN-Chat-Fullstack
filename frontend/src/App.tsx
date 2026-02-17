import { useEffect, useState } from 'react';

type Model = { id: string; name: string };
type Msg = { role: 'user' | 'assistant'; content: string };

export function App() {
  const [models, setModels] = useState<Model[]>([]);
  const [model, setModel] = useState('');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    fetch('/api/models').then(r => r.json()).then(d => {
      setModels(d.models || []);
      if (d.models?.[0]) setModel(d.models[0].id);
    });
  }, []);

  async function send() {
    if (!prompt.trim() || !model) return;
    const current = prompt;
    setMessages(m => [...m, { role: 'user', content: current }, { role: 'assistant', content: '' }]);
    setPrompt('');
    setTyping(true);

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ conversationId: 'demo-conv', model, prompt: current })
    });
    if (!res.ok || !res.body) {
      setTyping(false);
      setMessages(m => {
        const next = [...m];
        next[next.length - 1] = { role: 'assistant', content: '[Error: failed request]' };
        return next;
      });
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      accumulated += chunk;
      setMessages(m => {
        const next = [...m];
        next[next.length - 1] = { role: 'assistant', content: accumulated };
        return next;
      });
    }
    setTyping(false);
  }

  return (
    <main className="paper">
      <header>
        <h1>KMN Daily AI</h1>
        <p>Newspaper-style chatbot console</p>
      </header>
      <section className="columns">
        <article className="col chat">
          {messages.map((m, i) => <p key={i} className={m.role}>{m.content}</p>)}
          {typing && <p className="meta">Typing…</p>}
        </article>
        <aside className="col controls">
          <label>Model</label>
          <select value={model} onChange={e => setModel(e.target.value)}>
            {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <label>Message</label>
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
          }} />
          <button onClick={send}>Send</button>
        </aside>
      </section>
    </main>
  );
}
