---
layout: default
permalink: /id/teaching/
lang: id
slug: teaching
description: "Daftar mata kuliah Informatika yang diampu Feliks Samosir di Universitas Pelita Harapan, riwayat semester, dan materi publik yang tersedia."
title: Pengajaran
subtitle: "Mata kuliah di UPH Informatika"
---

{% comment %} Course cards link to /id/teaching/<slug>/ (layout: course). {% endcomment %}

<h2 id="courses">Mata kuliah</h2>

<p>Pilih mata kuliah untuk melihat riwayat semester. RPS dan materi publik ditautkan jika tersedia.</p>

{% for group in site.data.teaching.groups %}
<h3>{{ group.label.id }}</h3>
<div class="area-grid">
{% for course in group.courses %}
  {% include course-card.html course=course group=group lang="id" %}
{% endfor %}
</div>
{% endfor %}

<h2 id="supervision">Bimbingan</h2>

{{ site.data.teaching.supervision.id }}
