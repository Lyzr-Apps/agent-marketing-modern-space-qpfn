'use client'

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { FiInstagram, FiLinkedin, FiTwitter, FiFacebook, FiLayout, FiFileText, FiImage, FiClock, FiCopy, FiCheck, FiDownload, FiPlus, FiSearch, FiAlertCircle, FiRefreshCw, FiChevronRight, FiTarget, FiTrendingUp, FiStar, FiHash, FiArrowRight, FiEdit3, FiZap, FiExternalLink } from 'react-icons/fi'
import { HiOutlineSparkles, HiOutlineDocumentText, HiOutlineLightBulb } from 'react-icons/hi'
import { BiPalette } from 'react-icons/bi'

// ─── Agent IDs ────────────────────────────────────────────────────────────────
const CAMPAIGN_COORDINATOR_ID = '699c80de90171ae9b4817c4e'
const GRAPHIC_DESIGNER_ID = '699c80ee90171ae9b4817c50'

// ─── Theme Variables ──────────────────────────────────────────────────────────
const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '30 30% 92%',
  '--secondary-foreground': '20 40% 20%',
  '--muted': '30 25% 90%',
  '--muted-foreground': '20 25% 45%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
  '--border': '30 35% 88%',
  '--input': '30 35% 88%',
  '--ring': '24 95% 53%',
  '--radius': '0.875rem',
  '--popover': '30 40% 98%',
  '--popover-foreground': '20 40% 10%',
}

// ─── TypeScript Interfaces ────────────────────────────────────────────────────
interface CampaignBrief {
  topic: string
  platforms: string[]
  tone: string
  targetAudience: string
  keyMessages: string
}

interface Post {
  variation_number: number
  caption: string
  character_count: number
  call_to_action: string
  content_type: string
}

interface PlatformData {
  platform_name: string
  posts: Post[]
  platform_hashtags: string[]
}

interface Keyword {
  keyword: string
  relevance_score: number
  trend_status: string
}

interface ReadabilityData {
  grade_level: string
  score: number
  assessment: string
}

interface SEOAnalysis {
  keywords: Keyword[]
  readability: ReadabilityData
  seo_score: number
  improvement_suggestions: string[]
}

interface ContentPackage {
  campaign_summary: string
  platforms: PlatformData[]
  seo_analysis: SEOAnalysis
  content_plan_summary: string
}

interface Graphic {
  platform: string
  format_type: string
  dimensions: string
  design_description: string
  text_overlay: string
}

interface GraphicsPackage {
  graphics: Graphic[]
  design_notes: string
  imageUrls: string[]
}

interface Campaign {
  id: string
  brief: CampaignBrief
  content?: ContentPackage
  graphics?: GraphicsPackage
  createdAt: string
  status: 'draft' | 'complete'
}

// ─── Sample Data ──────────────────────────────────────────────────────────────
const SAMPLE_BRIEF: CampaignBrief = {
  topic: 'Summer Product Launch - EcoBreeze Smart Fan',
  platforms: ['Instagram', 'LinkedIn', 'Twitter/X'],
  tone: 'Bold',
  targetAudience: 'Eco-conscious millennials and Gen Z consumers aged 22-38 who value sustainable home products and smart technology.',
  keyMessages: 'Revolutionary energy-efficient cooling. Made from 100% recycled materials. Smart home compatible. Whisper-quiet operation.',
}

const SAMPLE_CONTENT: ContentPackage = {
  campaign_summary: 'A multi-platform campaign for the EcoBreeze Smart Fan targeting eco-conscious millennials, emphasizing sustainability, innovation, and smart home integration across Instagram, LinkedIn, and Twitter/X.',
  platforms: [
    {
      platform_name: 'Instagram',
      posts: [
        { variation_number: 1, caption: 'Cool meets conscious. The EcoBreeze Smart Fan is here -- crafted from 100% recycled materials, whisper-quiet, and smart home ready. This is the future of sustainable cooling.\n\nPre-order now and breathe easier.', character_count: 218, call_to_action: 'Pre-order via link in bio', content_type: 'Carousel Post' },
        { variation_number: 2, caption: 'Your AC bill called. It wants a break.\n\nMeet EcoBreeze: the smart fan that cuts energy use by 60% while keeping you perfectly cool. Made from recycled ocean plastics. Compatible with Alexa & Google Home.', character_count: 205, call_to_action: 'Shop now -- link in bio', content_type: 'Reel' },
      ],
      platform_hashtags: ['#EcoBreeze', '#SustainableLiving', '#SmartHome', '#GreenTech', '#EcoFriendly', '#SummerEssentials'],
    },
    {
      platform_name: 'LinkedIn',
      posts: [
        { variation_number: 1, caption: 'We are proud to announce the launch of EcoBreeze -- a smart fan engineered for the sustainability-first generation.\n\nKey innovations:\n- 100% recycled materials construction\n- 60% lower energy consumption vs. traditional fans\n- Full smart home ecosystem integration\n- Ultra-quiet 18dB operation\n\nAt the intersection of climate responsibility and consumer technology, EcoBreeze represents our commitment to proving that sustainable products do not require compromise.', character_count: 420, call_to_action: 'Learn more about our sustainability initiative', content_type: 'Article Post' },
      ],
      platform_hashtags: ['#ProductLaunch', '#Sustainability', '#CleanTech', '#Innovation'],
    },
    {
      platform_name: 'Twitter/X',
      posts: [
        { variation_number: 1, caption: 'Your next fan should do more than spin.\n\nEcoBreeze: recycled materials, smart home ready, 60% less energy.\n\nThe future of cooling is here.', character_count: 148, call_to_action: 'Pre-order today', content_type: 'Thread Starter' },
        { variation_number: 2, caption: 'Hot take: your fan should care about the planet as much as you do.\n\nIntroducing EcoBreeze -- made from ocean plastics, runs on a whisper, plays nice with Alexa.', character_count: 162, call_to_action: 'Check it out', content_type: 'Single Tweet' },
      ],
      platform_hashtags: ['#EcoBreeze', '#GreenTech', '#SmartFan'],
    },
  ],
  seo_analysis: {
    keywords: [
      { keyword: 'eco-friendly smart fan', relevance_score: 95, trend_status: 'Trending Up' },
      { keyword: 'sustainable home cooling', relevance_score: 88, trend_status: 'Stable' },
      { keyword: 'recycled materials fan', relevance_score: 82, trend_status: 'Trending Up' },
      { keyword: 'smart home compatible fan', relevance_score: 79, trend_status: 'Stable' },
      { keyword: 'energy efficient cooling', relevance_score: 91, trend_status: 'Trending Up' },
    ],
    readability: { grade_level: '8th Grade', score: 72, assessment: 'Content is accessible and easy to read for a broad audience while maintaining professional credibility.' },
    seo_score: 84,
    improvement_suggestions: [
      'Include specific energy savings metrics in all platform variations',
      'Add user testimonial quotes to increase social proof',
      'Use more action-oriented verbs in Instagram captions',
      'Consider adding comparison data against competitor products',
      'Optimize hashtag mix with 60% niche and 40% broad tags',
    ],
  },
  content_plan_summary: 'The campaign leverages a phased rollout starting with teaser content on Instagram, followed by an in-depth LinkedIn article, and real-time engagement via Twitter/X threads. Each platform is optimized for its native audience behavior and content format preferences.',
}

const SAMPLE_GRAPHICS: GraphicsPackage = {
  graphics: [
    { platform: 'Instagram', format_type: 'Carousel Slide', dimensions: '1080x1080', design_description: 'Minimalist product shot of EcoBreeze fan against a gradient background transitioning from ocean blue to leaf green, with subtle recycling iconography.', text_overlay: 'Cool Meets Conscious' },
    { platform: 'LinkedIn', format_type: 'Banner Image', dimensions: '1200x627', design_description: 'Professional product photography with split composition -- fan on the left, sustainability metrics infographic on the right, clean white background.', text_overlay: 'Innovation Meets Responsibility' },
    { platform: 'Twitter/X', format_type: 'Header Image', dimensions: '1500x500', design_description: 'Wide-angle lifestyle shot showing the EcoBreeze in a modern living room setting with warm sunset lighting.', text_overlay: 'The Future of Cooling' },
  ],
  design_notes: 'All graphics use the EcoBreeze brand palette: Ocean Blue (#0077B6), Leaf Green (#52B788), and Warm White (#FAF3E0). Typography uses a modern sans-serif for headlines and clean body text for readability. Each graphic is optimized for its platform native dimensions.',
  imageUrls: [
    'https://images.unsplash.com/photo-1556740758-90de940b2946?w=600&h=600&fit=crop',
    'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=600&h=314&fit=crop',
    'https://images.unsplash.com/photo-1497366216548-37526070297c?w=750&h=250&fit=crop',
  ],
}

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: 'sample-1',
    brief: SAMPLE_BRIEF,
    content: SAMPLE_CONTENT,
    graphics: SAMPLE_GRAPHICS,
    createdAt: '2026-02-22T14:30:00Z',
    status: 'complete',
  },
  {
    id: 'sample-2',
    brief: { topic: 'Q1 Brand Awareness Push', platforms: ['Instagram', 'Facebook'], tone: 'Casual', targetAudience: 'Young professionals 25-35', keyMessages: 'New season, new look. Refresh your style.' },
    content: undefined,
    graphics: undefined,
    createdAt: '2026-02-20T09:15:00Z',
    status: 'draft',
  },
]

// ─── Platform Configuration ───────────────────────────────────────────────────
const platformIcons: Record<string, React.ReactNode> = {
  'Instagram': <FiInstagram className="w-4 h-4" />,
  'LinkedIn': <FiLinkedin className="w-4 h-4" />,
  'Twitter': <FiTwitter className="w-4 h-4" />,
  'Twitter/X': <FiTwitter className="w-4 h-4" />,
  'Facebook': <FiFacebook className="w-4 h-4" />,
}

const availablePlatforms = ['Instagram', 'LinkedIn', 'Twitter/X', 'Facebook']
const toneOptions = ['Professional', 'Casual', 'Bold', 'Playful']

// ─── Markdown Renderer ───────────────────────────────────────────────────────
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ─── Glass Card Style ─────────────────────────────────────────────────────────
const glassStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.75)',
  backdropFilter: 'blur(16px)',
  borderColor: 'rgba(255,255,255,0.18)',
  borderRadius: '0.875rem',
}

// ─── SEO Gauge Component ──────────────────────────────────────────────────────
function SEOGauge({ score }: { score: number }) {
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score > 70 ? '#22c55e' : score > 40 ? '#f59e0b' : '#ef4444'
  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r={radius} fill="none" stroke="hsl(30 30% 90%)" strokeWidth="8" />
      <circle cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset 1s ease' }} />
      <text x="60" y="55" textAnchor="middle" fontSize="28" fontWeight="600" fill="hsl(20 40% 10%)">{score}</text>
      <text x="60" y="75" textAnchor="middle" fontSize="12" fill="hsl(20 25% 45%)">SEO Score</text>
    </svg>
  )
}

// ─── Loading Overlay ──────────────────────────────────────────────────────────
function LoadingOverlay({ messages }: { messages: string[] }) {
  const [msgIndex, setMsgIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex(prev => (prev + 1) % messages.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [messages.length])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(6px)' }}>
      <Card className="w-[400px] border-0 shadow-2xl" style={{ background: 'rgba(255,255,255,0.95)', borderRadius: '1rem' }}>
        <CardContent className="py-10 flex flex-col items-center gap-6">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-t-transparent animate-spin" style={{ borderColor: 'hsl(24 95% 53%)', borderTopColor: 'transparent' }} />
            <div className="absolute inset-2 rounded-full border-4 border-b-transparent animate-spin" style={{ borderColor: 'hsl(12 80% 50%)', borderBottomColor: 'transparent', animationDirection: 'reverse', animationDuration: '1.5s' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <HiOutlineSparkles className="w-5 h-5" style={{ color: 'hsl(24 95% 53%)' }} />
            </div>
          </div>
          <div className="text-center">
            <p className="text-base font-semibold tracking-tight" style={{ color: 'hsl(20 40% 10%)' }}>{messages[msgIndex]}</p>
            <p className="text-xs mt-2" style={{ color: 'hsl(20 25% 45%)' }}>This may take a moment...</p>
          </div>
          <div className="w-full">
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'hsl(30 30% 90%)' }}>
              <div className="h-full rounded-full animate-pulse" style={{ width: '70%', background: 'linear-gradient(90deg, hsl(24 95% 53%), hsl(12 80% 50%))' }} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Copy Button ──────────────────────────────────────────────────────────────
function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (_) {
      // silent fallback
    }
  }, [text])
  return (
    <Button variant="ghost" size="sm" onClick={handleCopy} className="h-8 px-2 gap-1.5 text-xs">
      {copied ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiCopy className="w-3.5 h-3.5" />}
      {copied ? 'Copied' : (label ?? 'Copy')}
    </Button>
  )
}

// ─── Error Card ───────────────────────────────────────────────────────────────
function InlineError({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="py-6 flex items-start gap-3">
        <FiAlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium text-red-800">Something went wrong</p>
          <p className="text-xs text-red-600 mt-1">{error}</p>
          <Button variant="outline" size="sm" onClick={onRetry} className="mt-3 gap-1.5 text-red-700 border-red-300 hover:bg-red-100">
            <FiRefreshCw className="w-3.5 h-3.5" /> Retry
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── ErrorBoundary ────────────────────────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────
function DashboardScreen({
  brief,
  setBrief,
  onGenerate,
  campaigns,
  onSelectCampaign,
}: {
  brief: CampaignBrief
  setBrief: React.Dispatch<React.SetStateAction<CampaignBrief>>
  onGenerate: () => void
  campaigns: Campaign[]
  onSelectCampaign: (c: Campaign) => void
}) {
  const togglePlatform = (p: string) => {
    setBrief(prev => ({
      ...prev,
      platforms: prev.platforms.includes(p) ? prev.platforms.filter(x => x !== p) : [...prev.platforms, p],
    }))
  }

  const isValid = brief.topic.trim().length > 0 && brief.platforms.length > 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Campaign Brief Form */}
      <div className="lg:col-span-3">
        <Card className="border shadow-sm" style={glassStyle}>
          <CardHeader className="pb-4">
            <CardTitle className="text-xl tracking-tight flex items-center gap-2">
              <FiEdit3 className="w-5 h-5" style={{ color: 'hsl(24 95% 53%)' }} />
              Campaign Brief
            </CardTitle>
            <CardDescription className="text-sm">Fill in your campaign details to generate platform-specific content with SEO optimization.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="topic" className="text-sm font-medium">Topic / Campaign Name</Label>
              <Input id="topic" placeholder="e.g., Summer Product Launch - EcoBreeze Smart Fan" value={brief.topic} onChange={e => setBrief(prev => ({ ...prev, topic: e.target.value }))} className="h-10" />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Target Platforms</Label>
              <div className="flex flex-wrap gap-2">
                {availablePlatforms.map(p => {
                  const selected = brief.platforms.includes(p)
                  return (
                    <button key={p} onClick={() => togglePlatform(p)} className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${selected ? 'border-transparent shadow-md' : 'border-gray-200 bg-white hover:border-gray-300'}`} style={selected ? { background: 'hsl(24 95% 53%)', color: '#fff' } : {}}>
                      {platformIcons[p]} {p}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tone" className="text-sm font-medium">Tone</Label>
              <Select value={brief.tone} onValueChange={val => setBrief(prev => ({ ...prev, tone: val }))}>
                <SelectTrigger className="h-10"><SelectValue placeholder="Select tone..." /></SelectTrigger>
                <SelectContent>
                  {toneOptions.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="audience" className="text-sm font-medium">Target Audience</Label>
              <Textarea id="audience" placeholder="Describe your target audience..." value={brief.targetAudience} onChange={e => setBrief(prev => ({ ...prev, targetAudience: e.target.value }))} rows={3} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="messages" className="text-sm font-medium">Key Messages</Label>
              <Textarea id="messages" placeholder="What are the key messages to convey?" value={brief.keyMessages} onChange={e => setBrief(prev => ({ ...prev, keyMessages: e.target.value }))} rows={3} />
            </div>

            <Button onClick={onGenerate} disabled={!isValid} className="w-full h-11 text-base font-semibold gap-2 shadow-lg transition-all duration-200" style={isValid ? { background: 'hsl(24 95% 53%)', color: '#fff' } : {}}>
              <HiOutlineSparkles className="w-5 h-5" /> Generate Content
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Campaigns */}
      <div className="lg:col-span-2">
        <Card className="border shadow-sm" style={glassStyle}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg tracking-tight flex items-center gap-2">
              <FiClock className="w-4 h-4" style={{ color: 'hsl(24 95% 53%)' }} />
              Recent Campaigns
            </CardTitle>
          </CardHeader>
          <CardContent>
            {campaigns.length === 0 ? (
              <div className="text-center py-12">
                <FiPlus className="w-10 h-10 mx-auto mb-3" style={{ color: 'hsl(20 25% 75%)' }} />
                <p className="text-sm font-medium" style={{ color: 'hsl(20 25% 45%)' }}>Create your first campaign</p>
                <p className="text-xs mt-1" style={{ color: 'hsl(20 25% 60%)' }}>Fill out the brief and click Generate Content</p>
              </div>
            ) : (
              <ScrollArea className="h-[420px] pr-2">
                <div className="space-y-3">
                  {campaigns.map(c => (
                    <button key={c.id} onClick={() => onSelectCampaign(c)} className="w-full text-left p-3 rounded-xl border transition-all duration-200 hover:shadow-md group" style={{ background: 'rgba(255,255,255,0.6)', borderColor: 'hsl(30 35% 88%)' }}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate tracking-tight">{c.brief.topic}</p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            {Array.isArray(c.brief.platforms) && c.brief.platforms.map(p => (
                              <span key={p} className="inline-flex items-center justify-center w-6 h-6 rounded-md" style={{ background: 'hsl(30 30% 92%)' }}>
                                {platformIcons[p]}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs mt-1.5" style={{ color: 'hsl(20 25% 55%)' }}>
                            {new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge variant={c.status === 'complete' ? 'default' : 'secondary'} className="text-xs" style={c.status === 'complete' ? { background: 'hsl(142 76% 36%)', color: '#fff' } : {}}>
                            {c.status === 'complete' ? 'Complete' : 'Draft'}
                          </Badge>
                          <FiChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'hsl(24 95% 53%)' }} />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─── Content Review Screen ────────────────────────────────────────────────────
function ContentReviewScreen({
  campaign,
  onUpdateCampaign,
  onGenerateGraphics,
}: {
  campaign: Campaign
  onUpdateCampaign: (c: Campaign) => void
  onGenerateGraphics: () => void
}) {
  const content = campaign.content
  const platforms = Array.isArray(content?.platforms) ? content!.platforms : []
  const seo = content?.seo_analysis
  const [selectedPlatform, setSelectedPlatform] = useState(platforms[0]?.platform_name ?? '')

  useEffect(() => {
    if (platforms.length > 0 && !platforms.find(p => p.platform_name === selectedPlatform)) {
      setSelectedPlatform(platforms[0]?.platform_name ?? '')
    }
  }, [platforms, selectedPlatform])

  const currentPlatform = platforms.find(p => p.platform_name === selectedPlatform)
  const posts = Array.isArray(currentPlatform?.posts) ? currentPlatform!.posts : []
  const hashtags = Array.isArray(currentPlatform?.platform_hashtags) ? currentPlatform!.platform_hashtags : []
  const keywords = Array.isArray(seo?.keywords) ? seo!.keywords : []
  const suggestions = Array.isArray(seo?.improvement_suggestions) ? seo!.improvement_suggestions : []
  const seoScore = typeof seo?.seo_score === 'number' ? seo!.seo_score : 0

  const updateCaption = (platformName: string, variationNum: number, newCaption: string) => {
    if (!content) return
    const updatedPlatforms = content.platforms.map(p => {
      if (p.platform_name !== platformName) return p
      return {
        ...p,
        posts: Array.isArray(p.posts) ? p.posts.map(post => post.variation_number === variationNum ? { ...post, caption: newCaption, character_count: newCaption.length } : post) : [],
      }
    })
    onUpdateCampaign({ ...campaign, content: { ...content, platforms: updatedPlatforms } })
  }

  if (!content) {
    return (
      <div className="text-center py-20">
        <HiOutlineDocumentText className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(20 25% 75%)' }} />
        <p className="text-sm font-medium" style={{ color: 'hsl(20 25% 45%)' }}>No content generated yet</p>
        <p className="text-xs mt-1" style={{ color: 'hsl(20 25% 60%)' }}>Go to Dashboard and generate content for a campaign</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Campaign Summary */}
      <Card className="border shadow-sm" style={glassStyle}>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg flex-shrink-0" style={{ background: 'hsl(24 95% 53% / 0.1)' }}>
              <FiZap className="w-4 h-4" style={{ color: 'hsl(24 95% 53%)' }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold tracking-tight mb-1">Campaign Summary</p>
              <div className="text-sm" style={{ color: 'hsl(20 25% 35%)' }}>{renderMarkdown(content.campaign_summary ?? '')}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Plan Summary */}
      {content.content_plan_summary && (
        <Card className="border shadow-sm" style={glassStyle}>
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg flex-shrink-0" style={{ background: 'hsl(220 80% 50% / 0.1)' }}>
                <HiOutlineLightBulb className="w-4 h-4" style={{ color: 'hsl(220 80% 50%)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold tracking-tight mb-1">Content Plan</p>
                <div className="text-sm" style={{ color: 'hsl(20 25% 35%)' }}>{renderMarkdown(content.content_plan_summary)}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Area */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        {/* Platform Tabs + Content Cards */}
        <div className="xl:col-span-3 space-y-4">
          {/* Platform Selector */}
          <div className="flex flex-wrap gap-2">
            {platforms.map(p => {
              const isActive = selectedPlatform === p.platform_name
              const postCount = Array.isArray(p.posts) ? p.posts.length : 0
              return (
                <button key={p.platform_name} onClick={() => setSelectedPlatform(p.platform_name)} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${isActive ? 'border-transparent shadow-md' : 'bg-white border-gray-200 hover:border-gray-300'}`} style={isActive ? { background: 'hsl(24 95% 53%)', color: '#fff' } : {}}>
                  {platformIcons[p.platform_name]} {p.platform_name}
                  <span className={`text-xs font-normal px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20' : 'bg-gray-100'}`}>{postCount}</span>
                </button>
              )
            })}
          </div>

          {/* Post Cards */}
          <div className="space-y-4">
            {posts.map((post, idx) => (
              <Card key={`${selectedPlatform}-${post.variation_number}-${idx}`} className="border shadow-sm" style={glassStyle}>
                <CardContent className="py-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Badge className="text-xs" style={{ background: 'hsl(24 95% 53%)', color: '#fff' }}>Variation {post.variation_number}</Badge>
                      <Badge variant="outline" className="text-xs">{post.content_type ?? 'Post'}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs" style={{ color: 'hsl(20 25% 55%)' }}>{post.character_count ?? post.caption?.length ?? 0} chars</span>
                      <CopyButton text={post.caption ?? ''} />
                    </div>
                  </div>
                  <Textarea value={post.caption ?? ''} onChange={e => updateCaption(selectedPlatform, post.variation_number, e.target.value)} rows={Math.max(4, Math.ceil((post.caption?.length ?? 0) / 80))} className="text-sm resize-none leading-relaxed" style={{ borderColor: 'hsl(30 35% 88%)' }} />
                  {post.call_to_action && (
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'hsl(20 25% 45%)' }}>
                      <FiTarget className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'hsl(24 95% 53%)' }} />
                      <span className="font-medium">CTA:</span> {post.call_to_action}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Hashtags */}
          {hashtags.length > 0 && (
            <Card className="border shadow-sm" style={glassStyle}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FiHash className="w-4 h-4" style={{ color: 'hsl(24 95% 53%)' }} />
                    <p className="text-sm font-semibold tracking-tight">Platform Hashtags</p>
                  </div>
                  <CopyButton text={hashtags.join(' ')} label="Copy All" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {hashtags.map((tag, i) => (
                    <Badge key={i} variant="secondary" className="text-xs py-1 px-2.5" style={{ background: 'hsl(24 95% 53% / 0.1)', color: 'hsl(24 95% 40%)' }}>{tag}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* SEO Sidebar */}
        <div className="xl:col-span-1 space-y-4">
          {/* SEO Score */}
          <Card className="border shadow-sm" style={glassStyle}>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold tracking-tight flex items-center gap-2">
                <FiTrendingUp className="w-4 h-4" style={{ color: 'hsl(24 95% 53%)' }} />
                SEO Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 flex flex-col items-center">
              <SEOGauge score={seoScore} />
            </CardContent>
          </Card>

          {/* Readability */}
          {seo?.readability && (
            <Card className="border shadow-sm" style={glassStyle}>
              <CardContent className="py-4 px-4 space-y-2">
                <p className="text-sm font-semibold tracking-tight">Readability</p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{seo.readability.grade_level ?? 'N/A'}</Badge>
                  <span className="text-xs" style={{ color: 'hsl(20 25% 45%)' }}>Score: {seo.readability.score ?? 0}/100</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'hsl(20 25% 40%)' }}>{seo.readability.assessment ?? ''}</p>
              </CardContent>
            </Card>
          )}

          {/* Keywords */}
          {keywords.length > 0 && (
            <Card className="border shadow-sm" style={glassStyle}>
              <CardContent className="py-4 px-4 space-y-3">
                <p className="text-sm font-semibold tracking-tight">Keywords</p>
                <div className="space-y-2.5">
                  {keywords.map((kw, i) => {
                    const isTrendingUp = typeof kw.trend_status === 'string' && kw.trend_status.toLowerCase().includes('up')
                    return (
                      <div key={i} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-1">
                          <span className="font-medium truncate" style={{ color: 'hsl(20 40% 15%)' }}>{kw.keyword ?? ''}</span>
                          <Badge variant="secondary" className="text-[10px] flex-shrink-0 ml-1" style={isTrendingUp ? { background: 'hsl(142 76% 36% / 0.15)', color: 'hsl(142 76% 30%)' } : {}}>{kw.trend_status ?? 'Stable'}</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'hsl(30 30% 90%)' }}>
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${kw.relevance_score ?? 0}%`, background: 'hsl(24 95% 53%)' }} />
                          </div>
                          <span className="text-[10px] w-6 text-right" style={{ color: 'hsl(20 25% 55%)' }}>{kw.relevance_score ?? 0}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <Card className="border shadow-sm" style={glassStyle}>
              <CardContent className="py-4 px-4 space-y-2">
                <p className="text-sm font-semibold tracking-tight">Improvement Suggestions</p>
                <ul className="space-y-2">
                  {suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: 'hsl(20 25% 35%)' }}>
                      <FiStar className="w-3 h-3 flex-shrink-0 mt-0.5" style={{ color: 'hsl(24 95% 53%)' }} />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Generate Graphics CTA */}
      <div className="flex justify-center pt-2 pb-4">
        <Button onClick={onGenerateGraphics} className="h-12 px-8 text-base font-semibold gap-2 shadow-lg transition-all duration-200 hover:scale-105" style={{ background: 'hsl(24 95% 53%)', color: '#fff' }}>
          <BiPalette className="w-5 h-5" /> Generate Graphics
        </Button>
      </div>
    </div>
  )
}

// ─── Asset Gallery Screen ─────────────────────────────────────────────────────
function AssetGalleryScreen({
  campaign,
  onRegenerateGraphic,
}: {
  campaign: Campaign
  onRegenerateGraphic: (prompt: string) => void
}) {
  const graphics = campaign.graphics
  const graphicItems = Array.isArray(graphics?.graphics) ? graphics!.graphics : []
  const imageUrls = Array.isArray(graphics?.imageUrls) ? graphics!.imageUrls : []
  const designNotes = graphics?.design_notes ?? ''
  const [regenPrompt, setRegenPrompt] = useState('')
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({})

  if (!graphics || graphicItems.length === 0) {
    return (
      <div className="text-center py-20">
        <FiImage className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(20 25% 75%)' }} />
        <p className="text-sm font-medium" style={{ color: 'hsl(20 25% 45%)' }}>No graphics generated yet</p>
        <p className="text-xs mt-1" style={{ color: 'hsl(20 25% 60%)' }}>Go to Content Review and click Generate Graphics</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Generated Assets</h2>
          <p className="text-xs" style={{ color: 'hsl(20 25% 45%)' }}>{graphicItems.length} asset{graphicItems.length !== 1 ? 's' : ''} generated for {campaign.brief.topic}</p>
        </div>
        {imageUrls.length > 0 && (
          <Button variant="outline" className="gap-2 text-sm" onClick={() => { imageUrls.forEach(url => { if (url) window.open(url, '_blank') }) }}>
            <FiDownload className="w-4 h-4" /> Download All
          </Button>
        )}
      </div>

      {/* Design Notes */}
      {designNotes && (
        <Card className="border shadow-sm" style={glassStyle}>
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg flex-shrink-0" style={{ background: 'hsl(24 95% 53% / 0.1)' }}>
                <BiPalette className="w-4 h-4" style={{ color: 'hsl(24 95% 53%)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold tracking-tight mb-1">Design Notes</p>
                <div className="text-sm" style={{ color: 'hsl(20 25% 35%)' }}>{renderMarkdown(designNotes)}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {graphicItems.map((g, idx) => {
          const imageUrl = imageUrls[idx] ?? ''
          return (
            <Card key={idx} className="border shadow-sm overflow-hidden group" style={glassStyle}>
              {/* Image */}
              <div className="relative w-full aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
                {imageUrl && !imgErrors[idx] ? (
                  <img src={imageUrl} alt={g.design_description ?? `Graphic ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" onError={() => setImgErrors(prev => ({ ...prev, [idx]: true }))} loading="lazy" />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <FiImage className="w-10 h-10" style={{ color: 'hsl(20 25% 75%)' }} />
                    <span className="text-xs" style={{ color: 'hsl(20 25% 55%)' }}>Image unavailable</span>
                  </div>
                )}
                <Badge className="absolute top-3 left-3 text-xs gap-1 shadow-sm" style={{ background: 'hsl(24 95% 53%)', color: '#fff' }}>
                  {platformIcons[g.platform]}
                  <span>{g.platform ?? 'Unknown'}</span>
                </Badge>
              </div>
              <CardContent className="py-4 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <Badge variant="outline" className="text-xs">{g.format_type ?? 'Image'}</Badge>
                  <span className="text-xs font-mono" style={{ color: 'hsl(20 25% 55%)' }}>{g.dimensions ?? ''}</span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'hsl(20 25% 30%)' }}>{g.design_description ?? ''}</p>
                {g.text_overlay && (
                  <div className="text-xs px-3 py-2 rounded-lg" style={{ background: 'hsl(30 30% 94%)' }}>
                    <span className="font-medium" style={{ color: 'hsl(20 25% 45%)' }}>Text Overlay:</span>{' '}
                    <span className="font-medium" style={{ color: 'hsl(20 40% 15%)' }}>{g.text_overlay}</span>
                  </div>
                )}
                {imageUrl && (
                  <a href={imageUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:underline" style={{ color: 'hsl(24 95% 53%)' }}>
                    <FiDownload className="w-3.5 h-3.5" /> Download
                    <FiExternalLink className="w-3 h-3" />
                  </a>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Regenerate Section */}
      <Card className="border shadow-sm" style={glassStyle}>
        <CardContent className="py-4">
          <p className="text-sm font-semibold tracking-tight mb-3">Regenerate Graphics</p>
          <div className="flex gap-3">
            <Input placeholder="Describe adjustments (e.g., 'use warmer tones' or 'add product close-ups')..." value={regenPrompt} onChange={e => setRegenPrompt(e.target.value)} className="flex-1" />
            <Button onClick={() => { if (regenPrompt.trim()) { onRegenerateGraphic(regenPrompt.trim()); setRegenPrompt('') } }} disabled={!regenPrompt.trim()} className="gap-2 flex-shrink-0" style={{ background: 'hsl(24 95% 53%)', color: '#fff' }}>
              <FiRefreshCw className="w-4 h-4" /> Regenerate
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Campaign History Screen ──────────────────────────────────────────────────
function CampaignHistoryScreen({
  campaigns,
  onSelectCampaign,
  onDuplicateCampaign,
  onNavigateDashboard,
}: {
  campaigns: Campaign[]
  onSelectCampaign: (c: Campaign) => void
  onDuplicateCampaign: (c: Campaign) => void
  onNavigateDashboard: () => void
}) {
  const [search, setSearch] = useState('')
  const filtered = useMemo(() => {
    if (!search.trim()) return campaigns
    const q = search.toLowerCase()
    return campaigns.filter(c => c.brief.topic.toLowerCase().includes(q))
  }, [campaigns, search])

  if (campaigns.length === 0) {
    return (
      <div className="text-center py-20">
        <FiClock className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(20 25% 75%)' }} />
        <p className="text-sm font-medium" style={{ color: 'hsl(20 25% 45%)' }}>No campaigns yet</p>
        <p className="text-xs mt-1 mb-4" style={{ color: 'hsl(20 25% 60%)' }}>Create your first campaign to see it here</p>
        <Button onClick={onNavigateDashboard} className="gap-2" style={{ background: 'hsl(24 95% 53%)', color: '#fff' }}>
          <FiArrowRight className="w-4 h-4" /> Go to Dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'hsl(20 25% 55%)' }} />
          <Input placeholder="Search campaigns..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-10" />
        </div>
        <p className="text-xs" style={{ color: 'hsl(20 25% 55%)' }}>{filtered.length} campaign{filtered.length !== 1 ? 's' : ''}</p>
      </div>
      <div className="space-y-3">
        {filtered.map(c => {
          const postCount = Array.isArray(c.content?.platforms) ? c.content!.platforms.reduce((acc, p) => acc + (Array.isArray(p.posts) ? p.posts.length : 0), 0) : 0
          const graphicCount = Array.isArray(c.graphics?.graphics) ? c.graphics!.graphics.length : 0
          return (
            <Card key={c.id} className="border shadow-sm transition-all duration-200 hover:shadow-md" style={glassStyle}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <button onClick={() => onSelectCampaign(c)} className="text-left group">
                      <p className="text-sm font-semibold truncate tracking-tight group-hover:underline">{c.brief.topic}</p>
                    </button>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        {Array.isArray(c.brief.platforms) && c.brief.platforms.map(p => (
                          <span key={p} className="inline-flex items-center justify-center w-6 h-6 rounded-md" style={{ background: 'hsl(30 30% 92%)' }}>
                            {platformIcons[p]}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs" style={{ color: 'hsl(20 25% 55%)' }}>
                        {new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="text-xs" style={{ color: 'hsl(20 25% 55%)' }}>{postCount} post{postCount !== 1 ? 's' : ''}</span>
                      <span className="text-xs" style={{ color: 'hsl(20 25% 55%)' }}>{graphicCount} graphic{graphicCount !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={c.status === 'complete' ? 'default' : 'secondary'} className="text-xs" style={c.status === 'complete' ? { background: 'hsl(142 76% 36%)', color: '#fff' } : {}}>
                      {c.status === 'complete' ? 'Complete' : 'Draft'}
                    </Badge>
                    <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={() => onDuplicateCampaign(c)}>
                      <FiCopy className="w-3.5 h-3.5" /> Duplicate
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
      {filtered.length === 0 && search.trim() && (
        <div className="text-center py-10">
          <FiSearch className="w-8 h-8 mx-auto mb-3" style={{ color: 'hsl(20 25% 75%)' }} />
          <p className="text-sm" style={{ color: 'hsl(20 25% 45%)' }}>No campaigns match "{search}"</p>
        </div>
      )}
    </div>
  )
}

// ─── Agent Status Panel ───────────────────────────────────────────────────────
function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: CAMPAIGN_COORDINATOR_ID, name: 'Campaign Coordinator', purpose: 'Content strategy, posts, SEO' },
    { id: GRAPHIC_DESIGNER_ID, name: 'Graphic Designer', purpose: 'Social media graphics (DALL-E 3)' },
  ]
  return (
    <Card className="border shadow-sm" style={glassStyle}>
      <CardContent className="py-3 px-4">
        <p className="text-[10px] font-semibold tracking-widest uppercase mb-2.5" style={{ color: 'hsl(20 25% 55%)' }}>AI Agents</p>
        <div className="space-y-2.5">
          {agents.map(a => (
            <div key={a.id} className="flex items-center gap-2.5">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === a.id ? 'animate-pulse' : ''}`} style={{ background: activeAgentId === a.id ? 'hsl(24 95% 53%)' : 'hsl(142 76% 50%)' }} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{a.name}</p>
                <p className="text-[10px] truncate" style={{ color: 'hsl(20 25% 55%)' }}>{a.purpose}</p>
              </div>
              {activeAgentId === a.id && <Badge className="text-[10px] px-1.5 h-4" style={{ background: 'hsl(24 95% 53%)', color: '#fff' }}>Active</Badge>}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Main Page Component ──────────────────────────────────────────────────────
type ViewType = 'dashboard' | 'review' | 'gallery' | 'history'

export default function Page() {
  const [activeView, setActiveView] = useState<ViewType>('dashboard')
  const [sampleMode, setSampleMode] = useState(false)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingMessages, setLoadingMessages] = useState<string[]>(['Processing...'])
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const [brief, setBrief] = useState<CampaignBrief>({
    topic: '',
    platforms: [],
    tone: 'Professional',
    targetAudience: '',
    keyMessages: '',
  })

  // Apply sample data
  useEffect(() => {
    if (sampleMode) {
      setBrief(SAMPLE_BRIEF)
      setCampaigns(prev => {
        const nonSample = prev.filter(c => !c.id.startsWith('sample-'))
        return [...SAMPLE_CAMPAIGNS, ...nonSample]
      })
      setActiveCampaignId('sample-1')
    } else {
      setBrief({ topic: '', platforms: [], tone: 'Professional', targetAudience: '', keyMessages: '' })
      setCampaigns(prev => prev.filter(c => !c.id.startsWith('sample-')))
      setActiveCampaignId(prev => prev?.startsWith('sample-') ? null : prev)
    }
  }, [sampleMode])

  const activeCampaign = useMemo(() => campaigns.find(c => c.id === activeCampaignId) ?? null, [campaigns, activeCampaignId])

  const updateCampaign = useCallback((updated: Campaign) => {
    setCampaigns(prev => prev.map(c => c.id === updated.id ? updated : c))
  }, [])

  // Generate Content
  const handleGenerateContent = useCallback(async () => {
    setError(null)
    setLoading(true)
    setLoadingMessages(['Analyzing your brief...', 'Crafting platform content...', 'Optimizing for SEO...', 'Finalizing your content package...'])
    setActiveAgentId(CAMPAIGN_COORDINATOR_ID)

    const prompt = `Campaign Brief:\nTopic: ${brief.topic}\nPlatforms: ${brief.platforms.join(', ')}\nTone: ${brief.tone}\nTarget Audience: ${brief.targetAudience}\nKey Messages: ${brief.keyMessages}\n\nGenerate a comprehensive content package with platform-specific posts and SEO optimization.`

    try {
      const result: AIAgentResponse = await callAIAgent(prompt, CAMPAIGN_COORDINATOR_ID)

      if (result.success) {
        const data = result.response?.result
        const contentPkg: ContentPackage = {
          campaign_summary: typeof data?.campaign_summary === 'string' ? data.campaign_summary : '',
          platforms: Array.isArray(data?.platforms) ? data.platforms : [],
          seo_analysis: {
            keywords: Array.isArray(data?.seo_analysis?.keywords) ? data.seo_analysis.keywords : [],
            readability: {
              grade_level: data?.seo_analysis?.readability?.grade_level ?? '',
              score: typeof data?.seo_analysis?.readability?.score === 'number' ? data.seo_analysis.readability.score : 0,
              assessment: data?.seo_analysis?.readability?.assessment ?? '',
            },
            seo_score: typeof data?.seo_analysis?.seo_score === 'number' ? data.seo_analysis.seo_score : 0,
            improvement_suggestions: Array.isArray(data?.seo_analysis?.improvement_suggestions) ? data.seo_analysis.improvement_suggestions : [],
          },
          content_plan_summary: typeof data?.content_plan_summary === 'string' ? data.content_plan_summary : '',
        }

        const campaignId = Date.now().toString()
        const newCampaign: Campaign = {
          id: campaignId,
          brief: { ...brief },
          content: contentPkg,
          createdAt: new Date().toISOString(),
          status: 'draft',
        }
        setCampaigns(prev => [newCampaign, ...prev])
        setActiveCampaignId(campaignId)
        setActiveView('review')
      } else {
        setError(result.error ?? 'Failed to generate content. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [brief])

  // Generate Graphics
  const handleGenerateGraphics = useCallback(async () => {
    if (!activeCampaign?.content) return
    setError(null)
    setLoading(true)
    setLoadingMessages(['Designing your visuals...', 'Creating platform graphics...', 'Rendering images with DALL-E 3...', 'Applying brand styling...'])
    setActiveAgentId(GRAPHIC_DESIGNER_ID)

    const platformSummary = Array.isArray(activeCampaign.content.platforms)
      ? activeCampaign.content.platforms.map(p => {
          const firstPost = Array.isArray(p.posts) && p.posts.length > 0 ? p.posts[0] : null
          return `${p.platform_name}: "${firstPost?.caption?.slice(0, 120) ?? ''}"`
        }).join('\n')
      : ''

    const prompt = `Create social media graphics for the following campaign.\nCampaign topic: ${activeCampaign.brief.topic}\nPlatforms: ${activeCampaign.brief.platforms.join(', ')}\nTone: ${activeCampaign.brief.tone}\nContent:\n${platformSummary}\n\nGenerate platform-appropriate visuals with engaging design.`

    try {
      const gfxResult: AIAgentResponse = await callAIAgent(prompt, GRAPHIC_DESIGNER_ID)

      if (gfxResult.success) {
        const gfxData = gfxResult.response?.result
        const artifactFiles = Array.isArray(gfxResult.module_outputs?.artifact_files) ? gfxResult.module_outputs!.artifact_files : []
        const imageUrls = artifactFiles.map((f: { file_url?: string }) => f?.file_url ?? '').filter(Boolean)

        const graphicsPkg: GraphicsPackage = {
          graphics: Array.isArray(gfxData?.graphics) ? gfxData.graphics : [],
          design_notes: typeof gfxData?.design_notes === 'string' ? gfxData.design_notes : '',
          imageUrls,
        }

        const updated: Campaign = { ...activeCampaign, graphics: graphicsPkg, status: 'complete' }
        updateCampaign(updated)
        setActiveView('gallery')
      } else {
        setError(gfxResult.error ?? 'Failed to generate graphics. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [activeCampaign, updateCampaign])

  // Regenerate Graphics
  const handleRegenerateGraphic = useCallback(async (additionalPrompt: string) => {
    if (!activeCampaign) return
    setError(null)
    setLoading(true)
    setLoadingMessages(['Regenerating graphics...', 'Applying your adjustments...', 'Rendering updated visuals...'])
    setActiveAgentId(GRAPHIC_DESIGNER_ID)

    const prompt = `Regenerate social media graphics for campaign: ${activeCampaign.brief.topic}. Platforms: ${activeCampaign.brief.platforms.join(', ')}. Tone: ${activeCampaign.brief.tone}. Additional instructions: ${additionalPrompt}`

    try {
      const gfxResult: AIAgentResponse = await callAIAgent(prompt, GRAPHIC_DESIGNER_ID)

      if (gfxResult.success) {
        const gfxData = gfxResult.response?.result
        const artifactFiles = Array.isArray(gfxResult.module_outputs?.artifact_files) ? gfxResult.module_outputs!.artifact_files : []
        const imageUrls = artifactFiles.map((f: { file_url?: string }) => f?.file_url ?? '').filter(Boolean)

        const graphicsPkg: GraphicsPackage = {
          graphics: Array.isArray(gfxData?.graphics) ? gfxData.graphics : [],
          design_notes: typeof gfxData?.design_notes === 'string' ? gfxData.design_notes : '',
          imageUrls,
        }

        const updated: Campaign = { ...activeCampaign, graphics: graphicsPkg, status: 'complete' }
        updateCampaign(updated)
      } else {
        setError(gfxResult.error ?? 'Failed to regenerate graphics.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [activeCampaign, updateCampaign])

  const handleSelectCampaign = useCallback((c: Campaign) => {
    setActiveCampaignId(c.id)
    setError(null)
    if (c.graphics && Array.isArray(c.graphics.graphics) && c.graphics.graphics.length > 0) {
      setActiveView('gallery')
    } else if (c.content) {
      setActiveView('review')
    } else {
      setBrief({ ...c.brief })
      setActiveView('dashboard')
    }
  }, [])

  const handleDuplicateCampaign = useCallback((c: Campaign) => {
    setBrief({ ...c.brief })
    setActiveView('dashboard')
  }, [])

  const navItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <FiLayout className="w-[18px] h-[18px]" /> },
    { id: 'review', label: 'Content Review', icon: <FiFileText className="w-[18px] h-[18px]" /> },
    { id: 'gallery', label: 'Asset Gallery', icon: <FiImage className="w-[18px] h-[18px]" /> },
    { id: 'history', label: 'Campaign History', icon: <FiClock className="w-[18px] h-[18px]" /> },
  ]

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
        {loading && <LoadingOverlay messages={loadingMessages} />}

        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className="hidden md:flex flex-col w-64 flex-shrink-0 border-r" style={{ background: 'hsl(30 38% 95%)', borderColor: 'hsl(30 35% 88%)' }}>
            {/* Logo */}
            <div className="p-5 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}>
                  <FiZap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-sm font-bold tracking-tight leading-tight" style={{ color: 'hsl(20 40% 10%)' }}>Marketing</h1>
                  <h1 className="text-sm font-bold tracking-tight leading-tight" style={{ color: 'hsl(24 95% 53%)' }}>Command Center</h1>
                </div>
              </div>
            </div>

            <Separator style={{ background: 'hsl(30 35% 88%)' }} />

            {/* Nav */}
            <nav className="flex-1 p-3 space-y-1 mt-1">
              {navItems.map(item => {
                const isActive = activeView === item.id
                return (
                  <button key={item.id} onClick={() => { setActiveView(item.id); setError(null) }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'shadow-md' : 'hover:bg-white/60'}`} style={isActive ? { background: 'hsl(24 95% 53%)', color: '#fff' } : { color: 'hsl(20 25% 35%)' }}>
                    {item.icon}
                    {item.label}
                  </button>
                )
              })}
            </nav>

            {/* Agent Status */}
            <div className="p-3 mt-auto">
              <AgentStatusPanel activeAgentId={activeAgentId} />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Top Bar */}
            <header className="flex items-center justify-between px-6 py-3 border-b flex-shrink-0" style={{ borderColor: 'hsl(30 35% 88%)', background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)' }}>
              {/* Mobile nav */}
              <div className="flex md:hidden items-center gap-1 overflow-x-auto pb-1 mr-2">
                {navItems.map(item => {
                  const isActive = activeView === item.id
                  return (
                    <button key={item.id} onClick={() => { setActiveView(item.id); setError(null) }} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${isActive ? 'shadow' : ''}`} style={isActive ? { background: 'hsl(24 95% 53%)', color: '#fff' } : { color: 'hsl(20 25% 45%)' }}>
                      {item.icon} {item.label}
                    </button>
                  )
                })}
              </div>

              <div className="hidden md:block">
                <h2 className="text-lg font-semibold tracking-tight" style={{ color: 'hsl(20 40% 10%)' }}>{navItems.find(n => n.id === activeView)?.label ?? 'Dashboard'}</h2>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <Label htmlFor="sample-toggle" className="text-xs font-medium cursor-pointer" style={{ color: 'hsl(20 25% 45%)' }}>Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
              </div>
            </header>

            {/* Content Area */}
            <ScrollArea className="flex-1">
              <div className="p-6 max-w-7xl mx-auto w-full">
                {/* Inline Error */}
                {error && (
                  <div className="mb-5">
                    <InlineError error={error} onRetry={() => {
                      setError(null)
                      if (activeView === 'review' || activeView === 'gallery') handleGenerateGraphics()
                      else handleGenerateContent()
                    }} />
                  </div>
                )}

                {activeView === 'dashboard' && (
                  <DashboardScreen
                    brief={brief}
                    setBrief={setBrief}
                    onGenerate={handleGenerateContent}
                    campaigns={campaigns}
                    onSelectCampaign={handleSelectCampaign}
                  />
                )}

                {activeView === 'review' && activeCampaign && (
                  <ContentReviewScreen
                    campaign={activeCampaign}
                    onUpdateCampaign={updateCampaign}
                    onGenerateGraphics={handleGenerateGraphics}
                  />
                )}

                {activeView === 'review' && !activeCampaign && (
                  <div className="text-center py-20">
                    <HiOutlineDocumentText className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(20 25% 75%)' }} />
                    <p className="text-sm font-medium" style={{ color: 'hsl(20 25% 45%)' }}>No campaign selected</p>
                    <p className="text-xs mt-1 mb-4" style={{ color: 'hsl(20 25% 60%)' }}>Generate content from the Dashboard first</p>
                    <Button onClick={() => setActiveView('dashboard')} className="gap-2" style={{ background: 'hsl(24 95% 53%)', color: '#fff' }}>
                      <FiArrowRight className="w-4 h-4" /> Go to Dashboard
                    </Button>
                  </div>
                )}

                {activeView === 'gallery' && activeCampaign && (
                  <AssetGalleryScreen
                    campaign={activeCampaign}
                    onRegenerateGraphic={handleRegenerateGraphic}
                  />
                )}

                {activeView === 'gallery' && !activeCampaign && (
                  <div className="text-center py-20">
                    <FiImage className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(20 25% 75%)' }} />
                    <p className="text-sm font-medium" style={{ color: 'hsl(20 25% 45%)' }}>No assets to display</p>
                    <p className="text-xs mt-1 mb-4" style={{ color: 'hsl(20 25% 60%)' }}>Generate content and graphics first</p>
                    <Button onClick={() => setActiveView('dashboard')} className="gap-2" style={{ background: 'hsl(24 95% 53%)', color: '#fff' }}>
                      <FiArrowRight className="w-4 h-4" /> Go to Dashboard
                    </Button>
                  </div>
                )}

                {activeView === 'history' && (
                  <CampaignHistoryScreen
                    campaigns={campaigns}
                    onSelectCampaign={handleSelectCampaign}
                    onDuplicateCampaign={handleDuplicateCampaign}
                    onNavigateDashboard={() => setActiveView('dashboard')}
                  />
                )}

                {/* Mobile Agent Status */}
                <div className="md:hidden mt-6">
                  <AgentStatusPanel activeAgentId={activeAgentId} />
                </div>
              </div>
            </ScrollArea>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
