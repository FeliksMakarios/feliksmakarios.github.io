---
layout: default
permalink: /en/teaching/
lang: en
slug: teaching
description: "Informatics courses taught by Feliks Samosir at Universitas Pelita Harapan, with semester history and available public resources."
title: Teaching
subtitle: "Courses at UPH Informatics"
---

{% comment %} Course cards link to /en/teaching/<slug>/ (layout: course). {% endcomment %}

<h2 id="courses">Courses</h2>

<p>Select a course to see past and current semesters. Public syllabi and course materials are linked when available.</p>

{% for group in site.data.teaching.groups %}
<h3>{{ group.label.en }}</h3>
<div class="area-grid">
{% for course in group.courses %}
  {% include course-card.html course=course group=group lang="en" %}
{% endfor %}
</div>
{% endfor %}

<h2 id="supervision">Supervision</h2>

{{ site.data.teaching.supervision.en }}
