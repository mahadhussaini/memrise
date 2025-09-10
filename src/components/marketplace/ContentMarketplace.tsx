'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Image from 'next/image';
import {
  Search,
  Star,
  DollarSign,
  BookOpen
} from 'lucide-react';

export function ContentMarketplace() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState({
    type: 'all',
    language: 'all',
    level: 'all',
    price: 'all',
    sortBy: 'featured'
  });
  const [userBalance] = useState(250);
  const [purchasedItems] = useState<Set<string>>(new Set());


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-4 mb-4">
            <Image
              src="/logo.svg"
              alt="Memrise Logo"
              width={160}
              height={40}
              className="h-10 w-auto opacity-80"
            />
            <h1 className="text-4xl font-bold">Marketplace</h1>
          </div>
          <p className="text-muted-foreground">
            Discover and purchase premium learning content
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-muted px-3 py-2 rounded-lg">
            <DollarSign className="h-4 w-4 text-green-600" />
            <span className="font-semibold">{userBalance} credits</span>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <select
              value={selectedFilter.type}
              onChange={(e) => setSelectedFilter(prev => ({ ...prev, type: e.target.value }))}
              className="p-2 border rounded-md"
            >
              <option value="all">All Types</option>
              <option value="lesson">Lessons</option>
              <option value="flashcard_set">Flashcards</option>
              <option value="video">Videos</option>
            </select>

            <select
              value={selectedFilter.language}
              onChange={(e) => setSelectedFilter(prev => ({ ...prev, language: e.target.value }))}
              className="p-2 border rounded-md"
            >
              <option value="all">All Languages</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <Card key={item} className="hover:shadow-md transition-shadow">
            <CardHeader className="p-0">
              <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600 rounded-t-lg flex items-center justify-center">
                <BookOpen className="h-12 w-12 text-white" />
              </div>
            </CardHeader>

            <CardContent className="p-4">
              <h3 className="font-semibold mb-2">Premium Content {item}</h3>
              <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                High-quality learning material created by expert educators
              </p>

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm">4.{item}</span>
                </div>
                <span className="font-bold text-primary">${item + 2}.99</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Expert Author</span>

                {purchasedItems.has(`item-${item}`) ? (
                  <Button variant="outline" size="sm" disabled>
                    Owned
                  </Button>
                ) : (
                  <Button size="sm">
                    Buy
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
