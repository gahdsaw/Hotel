import { createRouter, createWebHistory } from 'vue-router'

import HomePage from '../components/index.vue'
import AddBookingPage from '../components/addBooking.vue'
import AddManagerPage from '../components/addManager.vue'
import AddPricePage from '../components/addPrice.vue'
import BookingPage from '../components/booking.vue'
import CategoriesPage from '../components/categories.vue'
import CategoryPage from '../components/category.vue'
import LoginPage from '../components/login.vue'
import ManagePage from '../components/manage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomePage },
    { path: '/login', component: LoginPage },
    { path: '/booking/:code?', component: BookingPage },
    { path: '/add-booking', component: AddBookingPage },
    { path: '/categories', component: CategoriesPage },
    { path: '/category/:id?', component: CategoryPage },
    { path: '/manage', component: ManagePage },
    { path: '/add-manager', component: AddManagerPage },
    { path: '/add-price', component: AddPricePage },
    { path: '/logout', redirect: '/' },
    { path: '/fire-manager', redirect: '/manage' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
