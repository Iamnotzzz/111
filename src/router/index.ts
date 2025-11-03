import { createWebHistory, createRouter } from "vue-router";
import { useLogto } from "@logto/vue";

import { debug, debug_obo } from '@/debug/index.ts';

const Home = () => import('@/views/Home.vue');
const Login = () => import('@/components/Login.vue');
const Callback = () => import('@/components/Callback.vue');
const Elec = () => import('@/views/Elec.vue');
import Bill from './bill.js';
import { useAuthStore } from "@/utils/token.js";
import { apiUri } from "@/config.js";

const routes = [
    {
        path: "/",
        name: "Home",
        component: Home,
    },
    {
        path: "/login",
        name: "Login",
        component: Login
    },
    {
        path: "/callback",
        name: "Callback",
        component: Callback
    },
    Bill,
    {
        path: "/elec",
        name: "Elec",
        meta: { requireAuth: true },
        component: Elec
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

// Authentication
router.beforeEach(async (to, from) => {
    const { isAuthenticated, getAccessToken } = useLogto();
    debug(`\nfrom ${String(from.name)}, to ${String(to.name)}`);

    const authStore = useAuthStore();
    authStore.setToken(await getAccessToken(apiUri));

    if (to.meta.requireAuth && !isAuthenticated.value) {
        debug("redirect to login")
        return '/login?redirect=' + to.path;
    }
    debug("already login");

    return true;
})

export default router;
