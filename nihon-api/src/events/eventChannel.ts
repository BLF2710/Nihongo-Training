/** Reacts to one published event and reports what it did. */
export type EventHandler<Event, Result> = (event: Event) => Promise<Result>;

/**
 * Observer: publishers announce an event without knowing who reacts to it.
 * Handlers run one after another in the order they subscribed, so a later handler
 * may rely on the effects of an earlier one. A failing handler stops the rest and
 * its error reaches the publisher.
 */
export class EventChannel<Event, Result> {
  private readonly handlers: EventHandler<Event, Result>[] = [];

  /** Adds a handler; the returned function removes it again. */
  subscribe(handler: EventHandler<Event, Result>): () => void {
    this.handlers.push(handler);
    return () => {
      const index = this.handlers.indexOf(handler);
      if (index >= 0) this.handlers.splice(index, 1);
    };
  }

  /** Runs every handler for the event and returns their results in subscription order. */
  async publish(event: Event): Promise<Result[]> {
    const results: Result[] = [];
    for (const handler of [...this.handlers]) results.push(await handler(event));
    return results;
  }
}
