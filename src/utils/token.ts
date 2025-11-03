import { defineStore } from "pinia";

export const useAuthStore = defineStore('auth', {
    state: () => ({
        token: null as string | null,
    }),

    actions: {
        setToken(token: string | undefined) {
            this.token = token ?? '';
        }
    }
});