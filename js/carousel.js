(() => {
  window.addEventListener("load", () => {
    const el = document.querySelector(".testimonials-swiper");
    if (!el || !window.Swiper) return;

    // eslint-disable-next-line no-new
    new window.Swiper(el, {
      slidesPerView: 1,
      spaceBetween: 18,
      loop: true,
      grabCursor: true,
      autoplay: { delay: 5200, disableOnInteraction: false },
      pagination: { el: ".swiper-pagination", clickable: true },
      navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
      breakpoints: {
        992: { slidesPerView: 2, spaceBetween: 24 },
      },
    });
  });
})();

