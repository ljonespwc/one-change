import { runGeneration, type GenerationEnv } from './generation.ts';

// A persisted alarm outlives the browser request. Claiming the SQL job before the
// provider call prevents alarm redelivery from making a second billable request.
export class ImageGenerationJob {
  constructor(private state: DurableObjectState, private env: GenerationEnv) {}
  async fetch(request: Request) {
    const { id } = await request.json() as { id: string };
    await this.state.storage.put('job', id);
    if (await this.state.storage.getAlarm() === null) await this.state.storage.setAlarm(Date.now() + 1);
    return new Response('Queued');
  }
  async alarm() {
    const id = await this.state.storage.get<string>('job');
    if (id) await runGeneration(this.env, id);
  }
}
