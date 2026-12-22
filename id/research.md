---
layout: default
permalink: /id/research/
lang: id
slug: research
description: "Bidang riset, proyek berhibah, topik tugas akhir yang terbuka, dan pengabdian masyarakat di bidang NLP dan ML untuk konteks Indonesia di Universitas Pelita Harapan."
title: Riset dan Pengabdian Masyarakat
subtitle: "NLP dan ML untuk konteks Indonesia yang kurang terwakili"
---

<p class="lead">
Riset saya mempelajari apa yang patah ketika sistem NLP dan pemelajaran mesin arus utama bertemu dengan konteks Indonesia yang kurang terwakili: secara linguistik, demografis, spesifik domain, dan modalitas. Tujuannya dua: memahami mengapa sistem arus utama gagal di situasi ini, dan membangun pendekatan yang tangguh terhadapnya.
</p>

<h2>Bidang riset</h2>

<div class="area-grid">
  {% for area in site.data.research.areas %}
    {% assign sub_names = "" %}
    {% for sub in area.sub_areas %}
      {% if forloop.first %}
        {% assign sub_names = sub.name.id %}
      {% else %}
        {% assign sub_names = sub_names | append: ", " | append: sub.name.id %}
      {% endif %}
    {% endfor %}
    <article class="area-card">
      <h3>{{ area.name.id }}</h3>
      <p class="area-definition">{{ area.definition.id }}</p>
      <p class="area-subareas"><strong>Mencakup:</strong> {{ sub_names }}.</p>
      {% assign n_pubs = site.publications | where: "area", area.id %}{% assign n_topics = area.open_topics | where: "status", "open" %}{% assign n_students = site.students | where: "area", area.id %}
      <p class="area-stats"><a href="/id/research/{{ area.id }}/#subareas">{{ n_pubs.size }} {% if n_pubs.size == 1 %}publikasi{% else %}publikasi{% endif %}</a> · <a href="/id/research/{{ area.id }}/#topics">{{ n_topics.size }} topik terbuka</a> · <a href="/id/research/{{ area.id }}/#students">{{ n_students.size }} {% if n_students.size == 1 %}mahasiswa{% else %}mahasiswa{% endif %}</a></p>
      <a href="/id/research/{{ area.id }}/" class="btn-detail">Detail →</a>
    </article>
  {% endfor %}
</div>

<h2>Lintas bidang</h2>

<p>Untuk daftar lengkap publikasi, lihat <a href="/id/publications/">Publikasi</a>. Untuk mahasiswa yang pernah dan sedang saya bimbing, lihat <a href="/id/students/">Mahasiswa</a>.</p>

<div class="callout">
  <p><strong>Mencari dosen pembimbing TA?</strong> Tiap halaman detail bidang riset mencantumkan topik yang terbuka. Kirim email dengan CV, transkrip, dan paragraf singkat tentang alasan suatu topik menarik buat kamu.</p>
</div>

<h2 id="community-engagement">Pengabdian Masyarakat</h2>

<p>
Kegiatan pengabdian dan sosialisasi, pilar ketiga Tridharma Perguruan Tinggi bersama
pengajaran dan riset. Ini proyek kolaboratif dengan sekolah dan organisasi komunitas,
berfokus pada literasi digital dasar dan teknologi pendidikan.
</p>

{% assign items = site.community_service | sort: "year" | reverse %}
{% assign years = items | map: "year" | uniq %}

<div class="pub-timeline">
{% for year in years %}{% assign year_items = items | where: "year", year %}<details class="year-group"><summary class="year-summary"><span class="year-label">{{ year }}</span><span class="year-count">{{ year_items.size }} entri</span></summary><ul class="pub-list">{% for item in year_items %}<li class="pub-item"><div class="pub-title">{{ item.title }}</div><div class="pub-authors">{{ item.authors | join: ", " }}</div><div class="pub-meta"><span class="venue-badge venue-{{ item.venue_type }}">{% case item.venue_type %}{% when "journal" %}Jurnal{% when "conference" %}Konferensi{% else %}{{ item.venue_type | capitalize }}{% endcase %}</span><span class="pub-venue">{{ item.venue }}</span></div>{% if item.description_id %}<p class="pub-description">{{ item.description_id }}</p>{% endif %}{% if item.target_id %}<p class="pub-target"><em>Sasaran:</em> {{ item.target_id }}</p>{% endif %}</li>{% endfor %}</ul></details>{% endfor %}
</div>
