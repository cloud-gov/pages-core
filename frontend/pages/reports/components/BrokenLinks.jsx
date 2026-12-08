import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { plural } from '@util/reports';
import About from './about';
import GeneratedFor from './GeneratedFor';
import * as datetime from '@util/datetime';

export default function BrokenLinks({
  report,
  buildId,
  siteId,
}) {
  const scanTitle = 'Broken links';
  // eslint-disable-next-line max-len
  const pageTitle = `Pages | ${scanTitle} report for ${report.scan['host']} on ${report.startedAt} for build id ${buildId}`;

  /** @type {Object[]} */
  

  useEffect(() => {
    document.title = pageTitle;
  }, []);

  return (
    <>
      <div className="grid-row">
        <h1 className="font-serif-xl grid-col padding-right-2">
          {scanTitle}
          {' report for '}
          <br />
          {/* eslint-disable-next-line max-len */}
          <span className="font-code-lg text-normal text-primary-darker bg-accent-cool-lighter padding-x-05r narrow-mono break-anywhere">
            {report.scan['host']}
          </span>
          <span className="text-italic font-sans-lg text-normal margin-left-2">
            (all pages)
          </span>
        </h1>
        <span className="grid-col-auto inline-block margin-y-4">
          <a
            id="pages-logo"
            href="https://cloud.gov/pages"
            target="_blank"
            rel="noopener noreferrer"
            title="link to Pages homepage"
          >
            <img
              src="/images/logos/pages-horizontal.svg"
              className="width-15"
              alt="Pages logo"
            />
          </a>
        </span>
      </div>
      <div className="grid-row">
        <div className="grid-col">
          <h2
            className={`
              font-serif-xl
              grid-col
              padding-right-2
              margin-bottom-2
              padding-top-2
              margin-top-2
            `}
          >
            All broken occurrences {report.scan.results.totalBrokenOccurrences}
          </h2>
        </div>
      </div>
      <div className="grid-row border-top-1px padding-bottom-2">
        <div className="grid-col">
          <h3
            className="font-heading-lg margin-bottom-1 padding-top-2 margin-y-2"
          >
            Broken links{' '} 
              <span className="font-body-lg text-secondary-vivid">
                ({report.scan.results.totalBrokenDestinations})
              </span>
          </h3>
          <p>These destinations returned a response confirming 
            that the link is broken.</p>
        </div>
      </div>
      <div className="grid-row">
        <div className="grid-col">
          {report.brokenLinks.map((finding, fi) => (
            <details key={fi}>
              <summary>
                <code>{finding.url}</code>
                {' '}
                <span className="padding-left-3px">{finding.status}</span>
              </summary>
              <div className="font-mono-3xs">
                <div className="margin-bottom-1 report-item">
                  <div className="finding-content padding-x-2">
                    <p 
                      className="font-body-2xs line-height-body-3"
                    >{finding.occurrences.length} 
                    {plural(finding.occurrences.length, ' affected location')}</p>
                    {finding.occurrences?.map((url, i) => (
                      <div className="occurrence margin-top-1 
                        border-left-1 border-base-light padding-left-2"
                        key={i}  
                      >
                        <strong>Source page</strong>
                        <div className="margin-y-1">
                          <code>{url.sourceUrl}</code>
                        </div>
                        {url.displayText && (
                          <>
                            <strong>Link text</strong>
                            <div className="margin-y-1">{url.displayText}</div>
                          </>
                        )}
                      </div>
                    ))}
                    
                  </div>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
      <div className="grid-row">
        <div className="grid-col">
          <h3
            className="font-heading-lg margin-bottom-1 padding-top-2 margin-y-2"
          >
            Could not verify{' '} 
              <span className="font-body-lg text-secondary-vivid">
                ({report.scan.results.totalUnverifiedDestinations})
              </span>
          </h3>
          <p>These destinations could not be reliably checked. 
            They may not actually be broken.</p>
        </div>
      </div>
      <div className="grid-row">
        <div className="grid-col">
          {report.unverifiedLinks.map((finding, fi) => (
            <details key={fi}>
              <summary>
                <code>{finding.url}</code>
              </summary>
              <div className="font-mono-3xs">
                <div className="margin-bottom-1 report-item">
                  <div className="finding-content padding-x-2">
                    <p 
                      className="font-body-2xs line-height-body-3"
                    >{finding.occurrences.length} 
                    {plural(finding.occurrences.length, ' affected location')}</p>
                    {finding.occurrences?.map((url, i) => (
                      <div className="occurrence margin-top-1 
                        border-left-1 border-base-light padding-left-2"
                        key={i}  
                      >
                        <strong>Source page</strong>
                        <div className="margin-y-1">
                          <code>{url.sourceUrl}</code>
                        </div>
                        {url.displayText && (
                          <>
                            <strong>Link text</strong>
                            <div className="margin-y-1">{url.displayText}</div>
                          </>
                        )}
                      </div>
                    ))}
                    
                  </div>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
      <div className="grid-row">
        <div className="grid-col">
          <About scanType="broken-links" siteId={siteId}>
            <GeneratedFor
              siteId={siteId}
              buildId={buildId}
              url={report.scan.host}
              timestamp={datetime.dateAndTimeSimple(report.scan.completedAt)}
              topClass="line-height-body-3"
            />
          </About>
        </div>
      </div>
    </>
  );
}

BrokenLinks.propTypes = {
  report: PropTypes.object.isRequired,
  sbtCustomRules: PropTypes.array,
  siteId: PropTypes.number.isRequired,
  sbtId: PropTypes.number.isRequired,
  sbtType: PropTypes.string.isRequired,
  buildId: PropTypes.number.isRequired,
};
