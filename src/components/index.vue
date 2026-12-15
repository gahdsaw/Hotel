<script lang="ts">
import { isAuthenticated, logout } from '../api/hotel'

export default {
  data() {
    return {
      bookingCode: '',
      arrDate: '',
      depDate: '',
      guests: '',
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
    goToBooking() {
      const query: Record<string, string> = {}
      if (this.arrDate) query.arr_date = this.arrDate
      if (this.depDate) query.dep_date = this.depDate
      if (this.guests) query.guests = this.guests
      this.$router.push({ path: '/add-booking', query })
    },
    async handleLogout() {
      await logout()
      this.$router.push('/')
    },
  },
}
</script>

<template>
  <div
    style="
      background-image: url('/assets/images/hotel.jpg');
      background-size: cover;
      height: 100vh;
    "
  >
    <header class="text-white">
      <div
        class="mask h-100"
        style="background-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), rgba(255, 255, 255, 0));"
      >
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
          <form class="my-2" @submit.prevent="searchBooking">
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
      </div>
    </header>

    <div class="container d-flex justify-content-center">
      <form
        class="bg-dark rounded-3 p-5 position-absolute top-50 start-50 translate-middle"
        style="--bs-bg-opacity: .7;"
        @submit.prevent="goToBooking"
      >
        <h3 class="text-white">Бронирование номера</h3>
        <div class="row">
          <div class="col-4">
            <div class="form-outline mb-4">
              <label for="check-in" class="form-label text-white-50">Дата заезда*</label>
              <input id="check-in" v-model="arrDate" type="date" class="form-control">
            </div>
          </div>
          <div class="col-4">
            <div class="form-outline mb-4">
              <label for="check-out" class="form-label text-white-50">Дата выезда*</label>
              <input id="check-out" v-model="depDate" type="date" class="form-control">
            </div>
          </div>
          <div class="col-4">
            <div class="form-outline mb-4">
              <label for="guests" class="form-label text-white-50">Количество гостей*</label>
              <select id="guests" v-model="guests" class="form-select">
                <option disabled value="">Количество</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
              </select>
            </div>
          </div>
        </div>
        <div class="d-flex justify-content-end">
          <button type="submit" class="btn btn-success btn-block">Бронировать</button>
        </div>
      </form>
    </div>
  </div>
</template>
