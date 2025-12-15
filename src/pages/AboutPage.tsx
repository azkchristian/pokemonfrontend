const AboutPage = () => {
  return (
    <section
      aria-labelledby="about-title"
      className="max-w-2xl mx-auto mt-10 glassy-input/80 rounded-2xl border border-white/10 p-6 soft-glow"
    >
      <h1
        id="about-title"
        className="text-3xl  font-semibold text-black"
      >
        À propos
      </h1>
      <p className="text-sm text-slate-200/90">
        Développé par : <strong>Christian Aziaka</strong>. retrouvez moi sur <a href="https://aziaka.com" className="text-black-500 underline">Mon Portfolio</a>.
      </p>
    </section>
  );
};

export default AboutPage;
