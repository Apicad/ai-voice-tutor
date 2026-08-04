import React from 'react'
import { TOPICS } from '../data/topics.js'

const DOMAIN_TAGS = { 0: 'Everything', 1: 'Domain 1 · 40–45%', 2: 'Domain 2 · 55–60%' }

export default function TopicPicker({ selected, onSelect }) {
  return (
    <div className="topic-grid">
      {TOPICS.map((topic) => (
        <button
          key={topic.id}
          className={`topic-card ${selected === topic.id ? 'topic-card-selected' : ''}`}
          onClick={() => onSelect(topic.id)}
        >
          <span className="topic-domain">{DOMAIN_TAGS[topic.domain]}</span>
          <span className="topic-title">{topic.title}</span>
          <span className="topic-blurb">{topic.blurb}</span>
        </button>
      ))}
    </div>
  )
}
