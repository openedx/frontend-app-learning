import React, { useLayoutEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Dropdown, useIndexOfLastVisibleChild } from '@openedx/paragon';
import { FormattedMessage } from '@edx/frontend-platform/i18n';
import classNames from 'classnames';

import { invisibleStyle } from './useIndexOfLastVisibleChild';

const sameOverflowChildren = (previous, next) => (
  previous.length === next.length
  && previous.every((child, index) => child.node === next[index].node
    && child.href === next[index].href
    && child.title === next[index].title
    && child.isActive === next[index].isActive)
);

const Tabs = ({ children, className, ...attrs }) => {
  const [containerElement, setContainerElement] = useState(null);
  const [overflowElement, setOverflowElement] = useState(null);
  const indexOfLastVisibleChild = useIndexOfLastVisibleChild(containerElement, overflowElement);
  const [overflowChildren, setOverflowChildren] = useState([]);

  // The children are hidden by writing to their DOM nodes instead of by cloning
  // them with a style prop, because a single child may render any number of
  // tabs - a plugin slot, for instance, is one child but several nav items.
  useLayoutEffect(() => {
    if (!containerElement) {
      return;
    }

    const nextOverflowChildren = [];
    Array.prototype.slice.call(containerElement.children)
      .filter(childNode => childNode !== overflowElement)
      .forEach((childNode, index) => {
        const isHidden = index > indexOfLastVisibleChild;
        const { style } = childNode;
        Object.keys(invisibleStyle).forEach(property => {
          style[property] = isHidden ? invisibleStyle[property] : '';
        });
        if (isHidden) {
          // A child is usually the tab link itself, but a plugin may wrap it,
          // so take the link from inside it when it is not one.
          const linkNode = childNode.matches('a[href]') ? childNode : childNode.querySelector('a[href]');
          nextOverflowChildren.push({
            node: linkNode || childNode,
            href: linkNode ? linkNode.getAttribute('href') : null,
            title: childNode.textContent.trim(),
            isActive: (linkNode || childNode).classList.contains('active'),
          });
        }
      });

    setOverflowChildren(previous => (
      sameOverflowChildren(previous, nextOverflowChildren) ? previous : nextOverflowChildren
    ));
  });

  return (
    <nav
      {...attrs}
      className={classNames('nav flex-nowrap', className)}
      ref={setContainerElement}
    >
      {children}
      {/* The hidden children are out of the normal layout flow, so the overflow
          menu follows the last visible one even though it is rendered last. */}
      <div
        className="nav-item flex-shrink-0"
        style={overflowChildren.length ? null : invisibleStyle}
        ref={setOverflowElement}
      >
        <Dropdown className="h-100">
          <Dropdown.Toggle variant="link" className="nav-link h-100" id="learn.course.tabs.navigation.overflow.menu">
            <FormattedMessage
              id="learn.course.tabs.navigation.overflow.menu"
              description="The title of the overflow menu for course tabs"
              defaultMessage="More..."
            />
          </Dropdown.Toggle>
          <Dropdown.Menu className="dropdown-menu-right">
            {overflowChildren.map(child => (child.href ? (
              <Dropdown.Item
                key={`${child.href}-${child.title}`}
                href={child.href}
                active={child.isActive}
                aria-current={child.isActive ? 'page' : undefined}
              >
                {child.title}
              </Dropdown.Item>
            ) : (
              <Dropdown.Item
                key={`${child.href}-${child.title}`}
                as="button"
                type="button"
                active={child.isActive}
                aria-current={child.isActive ? 'page' : undefined}
                onClick={() => child.node.click()}
              >
                {child.title}
              </Dropdown.Item>
            )))}
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </nav>
  );
};

Tabs.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
};

Tabs.defaultProps = {
  children: null,
  className: undefined,
};

export default Tabs;
