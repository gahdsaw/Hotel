<script lang="ts">
import { isAuthenticated, logout } from '../api/hotel'

export default {
  data() {
    return {
      bookingCode: '',
      isAuth: isAuthenticated(),
    }
  },
  mounted() {
    window.addEventListener('auth-changed', this.syncAuth)
  },
  beforeUnmount() {
    window.removeEventListener('auth-changed', this.syncAuth)
  },
  methods: {
    syncAuth() {
      this.isAuth = isAuthenticated()
    },
    searchBooking() {
      const code = this.bookingCode.trim()
      this.$router.push({ path: '/booking', query: code ? { code } : {} })
    },
    async handleLogout() {
      await logout()
      this.$router.push('/')
    },
  },
}
</script>

<template>
  <header class="bg-primary text-white">
    <div class="container d-flex justify-content-between py-2">
      <router-link to="/" class="navbar-brand text-white">
        <strong>HOTEL</strong>
      </router-link>
      <nav class="nav nav-pills">
        <router-link to="/" class="nav-link text-white">Главная</router-link>
        <router-link to="/categories" class="nav-link text-white">Категории</router-link>
        <router-link v-if="isAuth" to="/manage" class="nav-link text-white">Управление</router-link>
        <router-link v-if="!isAuth" to="/login" class="nav-link text-white">Вход</router-link>
        <a v-else href="#" class="nav-link text-white" @click.prevent="handleLogout">Выход</a>
      </nav>
      <form class="d-flex my-2" role="search" @submit.prevent="searchBooking">
        <div class="input-group">
          <input
            v-model="bookingCode"
            class="form-control"
            type="search"
            placeholder="Поиск заявки по коду"
            aria-label="Search"
          >
          <div class="input-group-append">
            <button class="btn btn-outline-light" type="submit">Найти</button>
          </div>
        </div>
      </form>
    </div>
  </header>
</template>
