const Bill = () => import('@/components/Bill.vue');
const Create = () => import('@/components/components_of_Main/create.vue');
const Check = () => import('@/components/components_of_Main/check.vue');
const Clear = () => import('@/components/components_of_Main/clear.vue');

const route = {
    path: "/bill",
    name: "Bill",
    component: Bill,
    meta: { requireAuth: true },
    children: [
        {
            path: "create",
            name: "BillCreate",
            component: Create,
        },
        {
            path: "check",
            name: "BillCheck",
            component: Check,
        },
        {
            path: "clear",
            name: "BillClear",
            component: Clear,
        }
    ]
}

export default route;
