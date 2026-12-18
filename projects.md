---
layout: default
title: Projects
permalink: /projects/
description: Small web tools by Sam Onn, including tools for Singapore taxi and private hire drivers.
---
<div class="wrap page">
  <h1 class="page-title">Projects</h1>
  <p class="page-intro">Small web tools I build with AI to solve everyday problems.</p>
  {%- assign groups = site.data.projects | group_by: "group" %}
  {%- for group in groups %}
  <h2 class="group-title">{{ group.name }}</h2>
  <div class="cards">
    {%- for project in group.items %}
    {% include project-card.html project=project %}
    {%- endfor %}
  </div>
  {%- endfor %}
</div>
