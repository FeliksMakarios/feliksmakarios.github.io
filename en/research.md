---
layout: default
permalink: /en/research/
lang: en
slug: research
description: "Research areas, funded projects, open thesis topics, and community engagement in NLP and ML for underrepresented Indonesian contexts at Universitas Pelita Harapan."
title: Research and Community Engagement
subtitle: "NLP and ML for underrepresented Indonesian contexts"
---

<p class="lead">
My research studies what breaks when mainstream NLP and machine learning systems meet underrepresented Indonesian contexts: linguistically, demographically, domain-specifically, and modally. The goal is twofold: to understand why mainstream systems fail in these settings, and to build approaches that are robust to them.
</p>

<p class="finder-entry"><a href="/en/research/topics/">Find a thesis topic →</a></p>

{% include research-map.html %}

<section class="research-extra">
<h2>Across all areas</h2>

<p>For the complete list of published work, see <a href="/en/publications/">Publications</a>. For students I've supervised and am currently supervising, see <a href="/en/students/">Students</a>.</p>
</section>

<section class="research-extra">
<h2 id="community-engagement">Community Engagement</h2>

<p>
Community engagement and outreach work, the third pillar of Tridharma Perguruan Tinggi
alongside teaching and research. These are collaborative projects with schools and
community organizations, focused on basic digital literacy and educational technology.
</p>

{% assign items = site.community_service | sort: "year" | reverse %}
{% assign years = items | map: "year" | uniq %}

<div class="pub-timeline">
{% for year in years %}{% assign year_items = items | where: "year", year %}<details class="year-group"><summary class="year-summary"><span class="year-label">{{ year }}</span><span class="year-count">{{ year_items.size }} {% if year_items.size == 1 %}entry{% else %}entries{% endif %}</span></summary><ul class="pub-list">{% for item in year_items %}<li class="pub-item" id="service-{{ item.slug }}"><div class="pub-title">{{ item.title }}</div><div class="pub-authors">{{ item.authors | join: ", " }}</div><div class="pub-meta"><span class="venue-badge venue-{{ item.venue_type }}">{{ item.venue_type | capitalize }}</span><span class="pub-venue">{{ item.venue }}</span></div>{% if item.description_en %}<p class="pub-description">{{ item.description_en }}</p>{% endif %}{% if item.target_en %}<p class="pub-target"><em>Target audience:</em> {{ item.target_en }}</p>{% endif %}</li>{% endfor %}</ul></details>{% endfor %}
</div>
</section>
