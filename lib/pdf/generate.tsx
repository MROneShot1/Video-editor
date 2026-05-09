import React from 'react'
import {
  Document, Page, Text, View, StyleSheet, Font, Image,
} from '@react-pdf/renderer'
import type { CMA, Comp, Profile, Brokerage } from '@/lib/supabase/types'
import { formatCurrency, formatDate } from '@/lib/utils'
import { recomputeAdjustedPrice, derivePriceRange } from '@/lib/adjustments'

// Use built-in PDF fonts
const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    backgroundColor: '#ffffff',
    paddingBottom: 40,
  },

  // Header bar
  header: {
    backgroundColor: '#1e3a5f',
    paddingHorizontal: 32,
    paddingVertical: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLogo: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#c9a227',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerLogoText: {
    color: '#1e3a5f',
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
  },
  headerAgentInfo: {
    flex: 1,
    marginLeft: 16,
  },
  headerBrokerage: {
    color: '#c9a227',
    fontSize: 10,
    letterSpacing: 1,
    marginBottom: 2,
  },
  headerName: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
  },
  headerContact: {
    color: '#94a3b8',
    fontSize: 9,
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  headerCMALabel: {
    color: '#94a3b8',
    fontSize: 9,
    letterSpacing: 1,
  },
  headerCMATitle: {
    color: '#ffffff',
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    marginTop: 2,
  },

  // Body
  body: {
    paddingHorizontal: 32,
    paddingTop: 24,
  },

  // Section
  sectionTitle: {
    fontSize: 10,
    color: '#1e3a5f',
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 1,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottom: '1.5px solid #c9a227',
  },

  // Subject property card
  subjectCard: {
    backgroundColor: '#f0f4ff',
    borderRadius: 6,
    padding: 16,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subjectAddress: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#1e3a5f',
    marginBottom: 4,
  },
  subjectDetails: {
    fontSize: 10,
    color: '#475569',
  },
  priceRangeBox: {
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: 8,
    color: '#64748b',
    letterSpacing: 0.5,
  },
  priceValue: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#1e3a5f',
  },
  priceLowHigh: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 2,
  },

  // Comps table
  table: {
    marginBottom: 20,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '0.5px solid #e2e8f0',
    paddingVertical: 6,
    alignItems: 'center',
  },
  tableHeader: {
    backgroundColor: '#1e3a5f',
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tableHeaderCell: {
    color: '#ffffff',
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 0.3,
  },
  tableCell: {
    fontSize: 8,
    color: '#374151',
  },
  colAddress:  { width: '28%', paddingLeft: 8 },
  colDetails:  { width: '20%', textAlign: 'center' as const },
  colSaleDate: { width: '12%', textAlign: 'center' as const },
  colSalePrice:{ width: '13%', textAlign: 'right' as const },
  colNetAdj:   { width: '12%', textAlign: 'right' as const },
  colAdjPrice: { width: '15%', textAlign: 'right' as const, paddingRight: 8 },

  // Adjustment grid
  adjGrid: {
    marginBottom: 20,
  },
  adjRow: {
    flexDirection: 'row',
    borderBottom: '0.5px solid #f1f5f9',
    paddingVertical: 4,
  },
  adjLabel: {
    width: '20%',
    fontSize: 8,
    color: '#374151',
    fontFamily: 'Helvetica-Bold',
    paddingLeft: 8,
  },
  adjSubject: {
    width: '15%',
    fontSize: 8,
    color: '#1e3a5f',
    textAlign: 'center',
    backgroundColor: '#f0f4ff',
    padding: 2,
  },
  adjCell: {
    fontSize: 8,
    textAlign: 'right',
    paddingRight: 6,
  },

  // Narrative
  narrativeSection: {
    marginBottom: 20,
  },
  narrativeHeading: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#1e3a5f',
    marginTop: 10,
    marginBottom: 4,
  },
  narrativeParagraph: {
    fontSize: 9,
    color: '#374151',
    lineHeight: 1.5,
    marginBottom: 6,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#f8fafc',
    borderTop: '1px solid #e2e8f0',
    padding: '10px 32px',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 7,
    color: '#94a3b8',
  },
  footerBrand: {
    fontSize: 7,
    color: '#c9a227',
    fontFamily: 'Helvetica-Bold',
  },
})

interface ReportProps {
  cma: CMA
  comps: Comp[]
  profile: Profile
  brokerage: Brokerage
}

export function CMAPDFDocument({ cma, comps, profile, brokerage }: ReportProps) {
  const activeComps = comps.filter(c => !c.is_excluded)
  const priceRange = derivePriceRange(activeComps)

  const narrativeLines = (cma.narrative ?? '').split('\n').filter(Boolean)

  return (
    <Document title={`CMA — ${cma.subject_address}`} author={profile.full_name}>
      {/* ── PAGE 1: Cover + Comps ── */}
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLogo}>
            <Text style={styles.headerLogoText}>C</Text>
          </View>
          <View style={styles.headerAgentInfo}>
            <Text style={styles.headerBrokerage}>
              {brokerage.name.toUpperCase()}
            </Text>
            <Text style={styles.headerName}>{profile.full_name}</Text>
            <Text style={styles.headerContact}>
              {[profile.title, profile.email, profile.phone].filter(Boolean).join(' · ')}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.headerCMALabel}>COMPARATIVE MARKET ANALYSIS</Text>
            <Text style={styles.headerCMATitle}>
              {cma.subject_address}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* Subject property */}
          <View style={styles.subjectCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.subjectAddress}>
                {cma.subject_address}, {cma.subject_city}, {cma.subject_state} {cma.subject_zip}
              </Text>
              <Text style={styles.subjectDetails}>
                {cma.subject_beds} Beds · {cma.subject_baths} Baths · {cma.subject_sqft.toLocaleString()} sqft Living · {cma.subject_lot_sqft.toLocaleString()} sqft Lot
              </Text>
              <Text style={styles.subjectDetails}>
                {cma.subject_year_built ? `Built ${cma.subject_year_built} · ` : ''}
                Condition: {cma.subject_condition.charAt(0).toUpperCase() + cma.subject_condition.slice(1)}
              </Text>
            </View>
            {priceRange && (
              <View style={styles.priceRangeBox}>
                <Text style={styles.priceLabel}>RECOMMENDED LIST PRICE</Text>
                <Text style={styles.priceValue}>{formatCurrency(priceRange.likely)}</Text>
                <Text style={styles.priceLowHigh}>
                  Range: {formatCurrency(priceRange.low)} – {formatCurrency(priceRange.high)}
                </Text>
              </View>
            )}
          </View>

          {/* Comps table */}
          <Text style={styles.sectionTitle}>COMPARABLE SALES</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, styles.colAddress]}>Address</Text>
              <Text style={[styles.tableHeaderCell, styles.colDetails, { textAlign: 'center' }]}>Details</Text>
              <Text style={[styles.tableHeaderCell, styles.colSaleDate, { textAlign: 'center' }]}>Sold</Text>
              <Text style={[styles.tableHeaderCell, styles.colSalePrice, { textAlign: 'right' }]}>Sale Price</Text>
              <Text style={[styles.tableHeaderCell, styles.colNetAdj, { textAlign: 'right' }]}>Net Adj</Text>
              <Text style={[styles.tableHeaderCell, styles.colAdjPrice, { textAlign: 'right' }]}>Adj Price</Text>
            </View>
            {activeComps.map((comp) => {
              const netAdj = (comp.adjusted_price ?? comp.sale_price) - comp.sale_price
              return (
                <View key={comp.id} style={styles.tableRow}>
                  <Text style={[styles.tableCell, styles.colAddress]}>{comp.address}</Text>
                  <Text style={[styles.tableCell, styles.colDetails, { textAlign: 'center' }]}>
                    {comp.beds}bd/{comp.baths}ba · {comp.sqft.toLocaleString()}sf
                  </Text>
                  <Text style={[styles.tableCell, styles.colSaleDate, { textAlign: 'center' }]}>
                    {formatDate(comp.sale_date)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colSalePrice, { textAlign: 'right', fontFamily: 'Helvetica-Bold' }]}>
                    {formatCurrency(comp.sale_price)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colNetAdj, { textAlign: 'right', color: netAdj >= 0 ? '#15803d' : '#dc2626' }]}>
                    {netAdj >= 0 ? '+' : ''}{formatCurrency(netAdj)}
                  </Text>
                  <Text style={[styles.tableCell, styles.colAdjPrice, { textAlign: 'right', fontFamily: 'Helvetica-Bold', color: '#1e3a5f' }]}>
                    {formatCurrency(comp.adjusted_price)}
                  </Text>
                </View>
              )
            })}
          </View>

          {/* Price reasoning */}
          {cma.price_reasoning && (
            <View style={{ marginBottom: 20, padding: 10, backgroundColor: '#f8fafc', borderRadius: 4 }}>
              <Text style={{ fontSize: 8, color: '#475569', lineHeight: 1.5 }}>{cma.price_reasoning}</Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Prepared by {profile.full_name} · {brokerage.name} · {new Date().toLocaleDateString()}
          </Text>
          <Text style={styles.footerBrand}>CMA Studio</Text>
        </View>
      </Page>

      {/* ── PAGE 2: Narrative ── */}
      {cma.narrative && (
        <Page size="LETTER" style={styles.page}>
          <View style={styles.header}>
            <View style={styles.headerLogo}>
              <Text style={styles.headerLogoText}>C</Text>
            </View>
            <View style={styles.headerAgentInfo}>
              <Text style={styles.headerBrokerage}>{brokerage.name.toUpperCase()}</Text>
              <Text style={styles.headerName}>Market Analysis</Text>
            </View>
            <View style={styles.headerRight}>
              <Text style={styles.headerCMATitle}>{cma.subject_address}</Text>
            </View>
          </View>

          <View style={styles.body}>
            <Text style={styles.sectionTitle}>AGENT'S MARKET ANALYSIS</Text>
            <View style={styles.narrativeSection}>
              {narrativeLines.map((line, i) => {
                const isH2 = line.startsWith('## ')
                return isH2 ? (
                  <Text key={i} style={styles.narrativeHeading}>{line.replace(/^## /, '')}</Text>
                ) : (
                  <Text key={i} style={styles.narrativeParagraph}>{line}</Text>
                )
              })}
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Prepared by {profile.full_name} · {brokerage.name} · {new Date().toLocaleDateString()}
            </Text>
            <Text style={styles.footerBrand}>CMA Studio</Text>
          </View>
        </Page>
      )}
    </Document>
  )
}
