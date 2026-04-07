import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, MessageSquare, User } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Post {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  user_id: string;
  created_at: string;
  profiles?: {
    email: string;
  };
}

export default function BlogList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profiles:user_id (email)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-brand-olive" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-16">
        <h1 className="text-7xl md:text-8xl mb-6">Browse everything.</h1>
        <p className="text-xl text-brand-gray max-w-2xl">
          Explore stories, ideas, and expertise from writers around the world.
        </p>
      </div>

      <div className="space-y-12">
        {posts.length === 0 ? (
          <div className="text-center py-20 bg-brand-sage/20 rounded-3xl border border-dashed border-black/10">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-brand-gray/40" />
            <p className="text-brand-gray text-lg">No posts yet. Be the first to share something!</p>
            <Link 
              to="/create" 
              className="inline-block mt-4 text-brand-olive font-medium hover:underline"
            >
              Create a post
            </Link>
          </div>
        ) : (
          posts.map((post) => (
            <article key={post.id} className="group">
              <Link to={`/post/${post.id}`} className="block space-y-4">
                <div className="flex items-center gap-3 text-sm text-brand-gray">
                  <div className="w-8 h-8 rounded-full bg-brand-sage flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span>{post.profiles?.email || 'Anonymous'}</span>
                  <span>•</span>
                  <span>{formatDistanceToNow(new Date(post.created_at))} ago</span>
                </div>
                
                <h2 className="text-3xl md:text-4xl group-hover:text-brand-olive transition-colors leading-tight">
                  {post.title}
                </h2>

                {post.image_url && (
                  <div className="rounded-2xl overflow-hidden aspect-video max-h-[300px] bg-brand-sage/20">
                    <img 
                      src={post.image_url} 
                      alt={post.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                
                <p className="text-brand-gray text-lg line-clamp-3 leading-relaxed">
                  {post.content}
                </p>
                
                <div className="pt-2">
                  <span className="text-brand-olive font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                    Read more <span className="text-xl">→</span>
                  </span>
                </div>
              </Link>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
