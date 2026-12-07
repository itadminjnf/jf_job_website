'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Container } from '@/components/common/Container';
import { JobSearch } from '@/components/home/JobSearch';
import { PopularFilters } from '@/components/home/PopularFilters';
import { JobGrid } from '@/components/jobs/JobGrid';
import { JobFilters } from '@/components/jobs/JobFilters';
import { Job } from '@/types/job';
import { ProjectCtaSection } from '@/components/common/ProjectCtaSection';
import { useVacancyFilters } from '@/context/VacancyFilterContext';
import { getCategoryLabel, matchesCategory, matchesPopularChip } from '@/lib/vacancyFilters';
import styles from './vacancies.module.css';

interface VacanciesClientProps {
  initialJobs: Job[];
}

export function VacanciesClient({ initialJobs }: VacanciesClientProps) {
  const { filters, setFilters, clearFilters } = useVacancyFilters();

  const searchTerm = filters.keyword;
  const selectedLocation = filters.location;
  const selectedType = filters.jobType;
  const activeChip = filters.filter;
  const activeCategory = filters.category;
  const activeCategoryLabel = getCategoryLabel(activeCategory);

  const filterKey = `${searchTerm}|${selectedLocation}|${selectedType}|${activeChip}|${activeCategory}`;
  const [pagination, setPagination] = useState({ filterKey, page: 1 });
  const currentPage = pagination.filterKey === filterKey ? pagination.page : 1;

  const ITEMS_PER_PAGE = 9;

  // Support incoming query-string links once and normalize the browser URL to /vacancies
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') || '';
    const location = params.get('location') || '';
    const type = params.get('type') || '';
    const filter = params.get('filter') || '';
    const category = params.get('category') || '';

    if (q || location || type || filter || category) {
      setFilters(
        { keyword: q, location, jobType: type, filter, category },
        { replace: true }
      );
      window.history.replaceState(null, '', '/vacancies');
    }
  }, [setFilters]);

  const handleSearch = ({ keyword, location, jobType }: { keyword: string; location: string; jobType: string }) => {
    const formattedType = jobType === 'All types' ? '' : jobType;
    setFilters({ keyword, location, jobType: formattedType });
  };

  const handleChipSelect = (chipId: string) => {
    setFilters({ filter: chipId });
  };

  // Filter the live jobs using all criteria
  const filteredJobs = useMemo(() => {
    const filtered = initialJobs.filter((job) => {
      // 1. Location match
      const matchLoc =
        !selectedLocation ||
        job.country.toLowerCase().includes(selectedLocation.toLowerCase()) ||
        job.city.toLowerCase().includes(selectedLocation.toLowerCase()) ||
        job.location.toLowerCase().includes(selectedLocation.toLowerCase());

      // 2. Type match
      const matchType =
        !selectedType ||
        job.type.toLowerCase().includes(selectedType.toLowerCase());

      // 3. Search Keyword match (title, company, skills, description)
      const q = searchTerm.toLowerCase();
      const matchSearch =
        !searchTerm ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        (job.description && job.description.toLowerCase().includes(q)) ||
        (Array.isArray(job.skills) && job.skills.some((s) => s.toLowerCase().includes(q)));

      // 4. Popular Chip & Category filter match
      const matchChip = matchesPopularChip(job, activeChip);
      const matchCat = matchesCategory(job, activeCategory);

      return matchLoc && matchType && matchSearch && matchChip && matchCat;
    });

    // Always sort latest first
    return [...filtered].sort((a, b) => (b.dateTimestamp || 0) - (a.dateTimestamp || 0));
  }, [initialJobs, selectedLocation, selectedType, searchTerm, activeChip, activeCategory]);

  // Pagination calculation: 9 items per page
  const totalPages = Math.ceil(filteredJobs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedJobs = filteredJobs.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setPagination({ filterKey, page });
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  // Generate numbered pagination items
  const getPageNumbers = () => {
    if (totalPages <= 6) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 3) {
      return [1, 2, 3, 4, '...', totalPages];
    }
    if (currentPage >= totalPages - 2) {
      return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.mapBackground} aria-hidden="true" />
        <Container>
          <div className={styles.heroInner}>
            <span ></span>
            <h1 className={styles.title}>Explore International Vacancies</h1>
            <p className={styles.subtitle}>
              Browse verified job opportunities with premier technology and corporate leaders across Europe, Asia, and the Americas.
            </p>
          </div>
        </Container>
      </div>

      {/* Top Search Bar & Popular Filter Chips */}
      <JobSearch
        initialKeyword={searchTerm}
        initialLocation={selectedLocation}
        initialJobType={selectedType || 'All types'}
        onSearch={handleSearch}
        targetPath="/vacancies"
      />

      <PopularFilters
        activeFilter={activeChip}
        onSelectFilter={handleChipSelect}
        onClear={() => handleChipSelect('')}
        targetPath="/vacancies"
      />

      <section className={styles.contentSection}>
        <Container>
          <div className={styles.layout}>
            {/* Sidebar Filters */}
            <aside>
              <JobFilters
                selectedLocation={selectedLocation}
                onLocationChange={(loc) => setFilters({ location: loc })}
                selectedType={selectedType}
                onTypeChange={(t) => setFilters({ jobType: t })}
                onClear={clearFilters}
              />
            </aside>

            {/* Main Job Listing */}
            <main className={styles.mainContent}>
              <div className={styles.topBar}>
                <span className={styles.resultsCount}>
                  {filteredJobs.length > 0 ? (
                    <>
                      Showing {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, filteredJobs.length)} of {filteredJobs.length} active vacancies
                      {activeCategoryLabel ? ` in ${activeCategoryLabel}` : ''}
                    </>
                  ) : (
                    `No active vacancies found${activeCategoryLabel ? ` in ${activeCategoryLabel}` : ''}`
                  )}
                </span>
                {(searchTerm || selectedLocation || selectedType || activeChip || activeCategory) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className={styles.clearBtn}
                  >
                    Clear all filters
                  </button>
                )}
              </div>

              {/* Paginated Job Grid (9 items per page) */}
              <JobGrid jobs={paginatedJobs} />

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className={styles.pagination} aria-label="Pagination Navigation">
                  {/* Previous Button */}
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={styles.pageBtn}
                    aria-label="Previous Page"
                  >
                    ‹ Prev
                  </button>

                  {/* Page Numbers */}
                  {getPageNumbers().map((num, idx) => {
                    if (num === '...') {
                      return (
                        <span key={`ellipsis-${idx}`} className={styles.pageEllipsis}>
                          …
                        </span>
                      );
                    }
                    const pageNum = num as number;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handlePageChange(pageNum)}
                        className={`${styles.pageBtn} ${currentPage === pageNum ? styles.pageBtnActive : ''}`}
                        aria-current={currentPage === pageNum ? 'page' : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  {/* Next Button */}
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={styles.pageBtn}
                    aria-label="Next Page"
                  >
                    Next ›
                  </button>
                </div>
              )}
            </main>
          </div>
        </Container>
      </section>

      {/* Can't find the project CTA & Open Application */}
      <ProjectCtaSection />
    </div>
  );
}
