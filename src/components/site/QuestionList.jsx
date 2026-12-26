import React from 'react';

const QuestionList = ({ items }) => (
  <dl className="rows">
    {items.map(({ q, a }) => (
      <div key={q} className="py-7">
        <dt className="t-3">{q}</dt>
        <dd className="copy mt-2 !max-w-[68ch]">{a}</dd>
      </div>
    ))}
  </dl>
);

export default QuestionList;
