<script>
  let count = $state(0)
</script>

<section class="tp-paper tp-torn-b p-8 pb-14">
  <h1 class="tp-heading text-3xl">Same paper</h1>
  <div class="tp-field mt-4">
    <label class="tp-label" for="name">Name</label>
    <input class="tp-input" id="name" value="Ilham" />
  </div>
  <label class="tp-choice mt-4"><input class="tp-check" type="checkbox" checked /> Send a copy</label>
  <button class="tp-btn tp-btn-primary mt-4" onclick={() => count++}>Saved {count}</button>
</section>
