import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { createClient } from '@supabase/supabase-js';

type Task = { id: string; title: string; done: boolean; created_at: string };

// The publishable key is safe in front end code. Never use the secret key here.
const supabase = createClient(
  'https://tudfsgoqhkrxdenwmach.supabase.co',
  'sb_publishable_KdNupwwXfzUkN_6jsXOfww_grXVe0g0'
);

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  email = '';
  password = '';
  title = '';

  token = signal<string | null>(null);
  tasks = signal<Task[]>([]);
  message = signal('');

  async ngOnInit() {
    const { data } = await supabase.auth.getSession();
    this.token.set(data.session?.access_token ?? null);
    if (this.token()) await this.load();
  }

  private headers() {
    return {
      Authorization: `Bearer ${this.token()}`,
      'Content-Type': 'application/json',
    };
  }

  async signIn() {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: this.email,
      password: this.password,
    });
    if (error) return this.message.set(error.message);
    this.message.set('');
    this.token.set(data.session.access_token);
    await this.load();
  }

  async signOut() {
    await supabase.auth.signOut();
    this.token.set(null);
    this.tasks.set([]);
  }

  async load() {
    const res = await fetch('/api/tasks', { headers: this.headers() });
    if (!res.ok) return this.message.set('Could not load tasks');
    this.tasks.set(await res.json());
  }

  async add() {
    if (!this.title.trim()) return;
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ title: this.title }),
    });
    if (!res.ok) return this.message.set('Could not add task');
    this.title = '';
    await this.load();
  }

  async toggle(task: Task) {
    await fetch(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      headers: this.headers(),
      body: JSON.stringify({ done: !task.done }),
    });
    await this.load();
  }
}