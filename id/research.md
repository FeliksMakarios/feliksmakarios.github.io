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

<p class="finder-entry"><a href="/id/research/topics/">Cari topik skripsi →</a></p>

{% include research-map.html %}

<section class="research-extra">
<h2>Lintas bidang</h2>

<p>Untuk daftar lengkap publikasi, lihat <a href="/id/publications/">Publikasi</a>. Untuk mahasiswa yang pernah dan sedang saya bimbing, lihat <a href="/id/students/">Mahasiswa</a>.</p>
</section>

<section class="research-extra">
<h2 id="community-engagement">Pengabdian Masyarakat</h2>

<p>
Kegiatan pengabdian dan sosialisasi, pilar ketiga Tridharma Perguruan Tinggi bersama
pengajaran dan riset. Ini proyek kolaboratif dengan sekolah dan organisasi komunitas,
berfokus pada literasi digital dasar dan teknologi pendidikan.
</p>

{% assign items = site.community_service | sort: "year" | reverse %}
{% assign years = items | map: "year" | uniq %}

<div class="pub-timeline">
{% for year in years %}{% assign year_items = items | where: "year", year %}<details class="year-group"><summary class="year-summary"><span class="year-label">{{ year }}</span><span class="year-count">{{ year_items.size }} entri</span></summary><ul class="pub-list">{% for item in year_items %}<li class="pub-item" id="service-{{ item.slug }}"><div class="pub-title">{{ item.title }}</div><div class="pub-authors">{{ item.authors | join: ", " }}</div><div class="pub-meta"><span class="venue-badge venue-{{ item.venue_type }}">{% case item.venue_type %}{% when "journal" %}Jurnal{% when "conference" %}Konferensi{% else %}{{ item.venue_type | capitalize }}{% endcase %}</span><span class="pub-venue">{{ item.venue }}</span></div>{% if item.description_id %}<p class="pub-description">{{ item.description_id }}</p>{% endif %}{% if item.target_id %}<p class="pub-target"><em>Sasaran:</em> {{ item.target_id }}</p>{% endif %}</li>{% endfor %}</ul></details>{% endfor %}
</div>
</section>
