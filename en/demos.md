---
layout: default
permalink: /en/demos/
lang: en
slug: demos
description: "Interactive prototypes from Feliks Samosir's research, supervised student theses, and outreach for high school students, runnable in the browser."
title: Demos
subtitle: "Interactive prototypes from research, teaching, and outreach"
---

<p class="lead">
Working prototypes split into three categories: <strong>My Project</strong> for demos
I built around my own research and side projects, <strong>Student Project</strong> for
demos from thesis or course capstones I supervised, and <strong>Outreach</strong> for
demos used at open-house events with high-school students.
</p>

<div class="demo-tabs" role="group" aria-label="Demo categories">
  <button data-tab="all" class="active" type="button" aria-pressed="true">All</button>
  <button data-tab="my-project" type="button" aria-pressed="false">My Project</button>
  <button data-tab="student-project" type="button" aria-pressed="false">Student Project</button>
  <button data-tab="outreach" type="button" aria-pressed="false">Outreach</button>
</div>

<h2 class="visually-hidden">Demo list</h2>

{% assign demos = site.demos %}
{% assign categories = "my-project,student-project,outreach" | split: "," %}
{% for cat in categories %}
<section id="{{ cat }}" class="demo-section">
{% for demo in demos %}{% if demo.category == cat %}
<div class="card-demo" id="demo-{{ demo.slug }}">
  <div class="thumb" aria-hidden="true">{% if demo.thumbnail %}<img src="{{ demo.thumbnail }}" alt="" width="720" height="540" loading="lazy" decoding="async">{% else %}{{ demo.icon }}{% endif %}</div>
  <div>
    <p class="demo-category"><span class="tag tag-area">{% case demo.category %}{% when "my-project" %}My Project{% when "student-project" %}Student Project{% else %}Outreach{% endcase %}</span></p>
    <h3>{{ demo.title }}</h3>
    <p class="meta">{{ demo.meta.en }}</p>
    <p>{{ demo.description.en }}</p>
    {% if demo.student %}{% assign stu = site.students | where: "name", demo.student | first %}{% endif %}
    <p class="demo-links"><a href="{{ demo.demo_url }}"{% unless demo.url_is_internal %} target="_blank" rel="noopener external"{% endunless %}>Launch demo →</a>{% if stu and stu.thesis_url and stu.thesis_url != "" %}<a href="{{ stu.thesis_url }}" target="_blank" rel="noopener external">Read the thesis ↗</a>{% endif %}</p>
    {% assign stu = nil %}
  </div>
</div>
{% endif %}{% endfor %}
</section>
{% endfor %}

<script>
  (function() {
    var buttons = document.querySelectorAll('.demo-tabs button');
    var sections = document.querySelectorAll('.demo-section');
    buttons.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var tab = btn.getAttribute('data-tab');
        buttons.forEach(function(b) { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        sections.forEach(function(s) {
          s.hidden = (tab !== 'all' && s.id !== tab);
        });
      });
    });
  })();
</script>
