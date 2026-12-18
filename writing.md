---
layout: default
title: Writing
permalink: /writing/
description: Tutorials and notes on IT support, practical web tools and building with AI.
---
<div class="wrap page">
  <h1 class="page-title">Writing</h1>
  {%- if site.posts.size > 0 %}
  {%- if site.categories.size > 1 %}
  <div class="filters" hidden>
    <button class="filter" type="button" data-filter="all" aria-pressed="true">All</button>
    {%- for category in site.categories %}
    <button class="filter" type="button" data-filter="{{ category[0] | slugify }}" aria-pressed="false">{{ category[0] }}</button>
    {%- endfor %}
  </div>
  {%- endif %}
  <div class="cards">
    {%- for post in site.posts %}
    {% include post-card.html post=post %}
    {%- endfor %}
  </div>
  {%- else %}
  <p class="page-intro">Nothing published yet. Tutorials on IT support and building web tools will appear here.</p>
  {%- endif %}
</div>
