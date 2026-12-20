import { createClient, SupabaseClient as Client } from '@supabase/supabase-js';

export class SupabaseClient {
    private client: Client;

    constructor(url: string | undefined, key: string | undefined) {
        if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_KEY are required');

        this.client = createClient(url, key);
    }

    from(table: string) {
        return this.client.from(table);
    }
}
