import { createRouter, createWebHistory } from 'vue-router';
import StudentsView from '@/views/StudentsView.vue';

// app routes
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/students' },
    { path: '/students', name: 'students', component: StudentsView, meta: { title: 'Students' } },
    // these pages only load when you visit them
    {
      path: '/courses',
      name: 'courses',
      component: () => import('@/views/CoursesView.vue'),
      meta: { title: 'Courses' },
    },
    {
      path: '/enrollments',
      name: 'enrollments',
      component: () => import('@/views/EnrollmentsView.vue'),
      meta: { title: 'Enrollments' },
    },
    // any other url shows the not found page
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Page not found' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

// change the tab title on each page
router.afterEach((to) => {
  document.title = `${to.meta.title ?? 'Home'} · Student Management System`;
});

export default router;
