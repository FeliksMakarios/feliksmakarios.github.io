---
layout: default
permalink: /en/
lang: en
slug:
title:
show_title: false
description: "Feliks Samosir — Lecturer and researcher in Natural Language Processing at Universitas Pelita Harapan."
---

<section class="hero">
  <img src="/assets/img/feliks.jpg" width="600" height="600" alt="Feliks Samosir" class="hero-photo"
       onerror="this.style.display='none'">
  <div class="hero-text">
    <h1>Feliks Victor Parningotan Samosir</h1>
    <p class="hero-role">
      Full-time Lecturer of Informatics<br>
      Faculty of AI and Data Science, Universitas Pelita Harapan
    </p>
    {% include hero-links.html %}
  </div>
</section>

## About

<p class="lead">I am a full-time lecturer in the Faculty of AI and Data Science, Universitas Pelita Harapan (UPH), Tangerang, Indonesia. My research investigates what fails when mainstream NLP and machine learning systems encounter underrepresented Indonesian contexts, especially low-resource local languages such as Batak Toba. I currently lead <a href="https://nlptoba.org/">the second phase of the Batak Toba project</a>, funded by a UPH internal grant.</p>

<dl class="about-facts">
  <dt>Research</dt>
  <dd>Four areas: domain-specific NLP for specialized Indonesian text, low-resource Indonesian local languages, bias and fairness in Indonesian NLP datasets and models, and applied machine learning for real-world data. A first phase of the Batak Toba work built a <a href="https://github.com/FeliksMakarios/batak-toba-korpus">multi-domain Batak Toba corpus</a>; the ongoing second phase is drafting Universal Dependencies annotation guidelines for the language. In 2026 I took part in the SEACrowd Apprentice program, co-developing <a href="https://github.com/cppmai1103/CoRaL">CoRaL</a>, a multi-dimensional data curation framework for low-resource language training corpora, with collaborators at <a href="https://seacrowd.org/apprenticeship">SEACrowd</a>. Details are on the <a href="/en/research/">Research</a> page.</dd>

  <dt>Teaching</dt>
  <dd>{% include current-courses.html %}Since 2023 I have taught across the undergraduate Informatics curriculum. See semester history and available public resources on the <a href="/en/teaching/">Teaching</a> page. Explore AI and data science concepts through interactive visualizations in Indonesian on <a href="https://feliksmakarios.github.io/kupasai/">KupasAI</a>.
    <details class="about-more"><summary>All courses since 2023</summary>
      <p><strong>Foundations:</strong> Introduction to Informatics &amp; Computing, Computer Organization &amp; Architecture, Object-Oriented Modeling, Database Systems, and Software Development.</p>
      <p><strong>Data science and AI:</strong> Introduction to Data Science, Introduction to Artificial Intelligence, Introduction to Machine Learning, Advanced Machine Learning, Data Science Application Development Studio, and Natural Language Processing.</p>
    </details>
  </dd>

  <dt>Supervision</dt>
  <dd>I supervise undergraduate research primarily in NLP, with a steady minority of projects in applied machine learning. Recent thesis topics range from aspect-based sentiment analysis on Indonesian e-commerce to semantic search for theological corpora, dataset bias auditing, automatic speech recognition for Javanese, and tree-based ensemble methods for environmental data. The full list lives on the <a href="/en/students/">Students</a> page.</dd>

  <dt>Education</dt>
  <dd><strong>M.Kom.</strong>, <a href="https://www.maranatha.edu/">Universitas Kristen Maranatha</a>, Bandung, 2022. Thesis introducing BESKlus, a BERT-based extractive summarization model with K-Means clustering for scientific papers, advised by <a href="https://smartech.maranatha.edu/dosen/hapnes-toba/" target="_blank" rel="noopener">Hapnes Toba</a> and <a href="https://smartech.maranatha.edu/dosen/mewati-ayub/" target="_blank" rel="noopener">Mewati Ayub</a>.<br>
  <strong>S.Pd. in Informatics Engineering</strong>, <a href="https://um.ac.id/">Universitas Negeri Malang</a>, 2018, advised by <a href="https://pakar.um.ac.id/Data/Peneliti/u=7acd40b9-08f6-42ad-b72c-89b05c5dd868" target="_blank" rel="noopener">Heru Wahyu Herwanto</a> and <a href="https://pakar.um.ac.id/Data/Peneliti/u=7aa0937c-a5bd-4d63-9320-02680342670a" target="_blank" rel="noopener">Muhammad Jauharul Fuady</a>.</dd>

  <dt>Service</dt>
  <dd>Head of the Undergraduate Informatics Study Program (Department Chair), UPH, April 2024 to July 2026.</dd>
</dl>

## Recent news

{% comment %}
  date_str is "YYYY-MM" or "YYYY-MM-DD". A full date saved without quotes is read
  by YAML as a date object, so turn every value into text (append: "") before
  sorting; mixing dates and strings in `sort` would break the build.
{% endcomment %}
{% assign news_by_date = site.news | group_by_exp: "item", "item.date_str | append: ''" | sort: "name" | reverse %}
{% assign news = "" | split: "" %}
{% for date_group in news_by_date %}{% assign news = news | concat: date_group.items %}{% endfor %}
{% if news.size > 0 %}
{% assign latest_year = news_by_date[0].name | slice: 0, 4 %}
{% assign news_by_year = news | group_by_exp: "item", "item.date_str | append: '' | slice: 0, 4" %}

<div class="news-timeline">
{% for year_group in news_by_year %}{% if year_group.name == latest_year %}<details class="year-group" open>{% else %}<details class="year-group">{% endif %}<summary class="year-summary"><span class="year-label">{{ year_group.name }}</span><span class="year-count">{{ year_group.items.size }} {% if year_group.items.size == 1 %}entry{% else %}entries{% endif %}</span></summary>{% assign rest = year_group.items.size | minus: 5 %}<ul class="news-list">{% for item in year_group.items limit: 5 %}<li class="news-item"><span class="news-date">{% include date-label.html date=item.date_str lang="en" %}</span><div class="news-body"><strong>{{ item.title.en }}</strong><p>{{ item.text.en }}</p></div></li>{% endfor %}</ul>{% if rest > 0 %}<details class="news-more"><summary>Show {{ rest }} earlier items</summary><ul class="news-list">{% for item in year_group.items offset: 5 %}<li class="news-item"><span class="news-date">{% include date-label.html date=item.date_str lang="en" %}</span><div class="news-body"><strong>{{ item.title.en }}</strong><p>{{ item.text.en }}</p></div></li>{% endfor %}</ul></details>{% endif %}</details>{% endfor %}
</div>
{% else %}
<p class="muted-note">No recent news.</p>
{% endif %}

## Looking for a thesis supervisor?

If you are a UPH Informatics student interested in NLP or applied ML, take a look at my <a href="/en/research/">research areas</a>.
Each area's detail page lists open thesis topics; feel free to email me to discuss ideas.

{% assign open_topics = 0 %}{% for a in site.data.research.areas %}{% assign o = a.open_topics | where: "status", "open" %}{% assign open_topics = open_topics | plus: o.size %}{% endfor %}
<div class="callout">
  <p><strong>Currently open for:</strong> undergraduate thesis mentees in all four research areas, with
  {{ open_topics }} open topics right now. Examples include NLP for any low-resource language,
  including Indonesian regional languages such as Batak Toba, Javanese, or Sundanese (for instance Universal Dependencies
  annotation, LLM evaluation, and cross-lingual transfer), speech and multimodal NLP, bias in Indonesian language models,
  and machine learning for health and environmental data. Basic familiarity with Python and Hugging Face
  Transformers is helpful.</p>
</div>
