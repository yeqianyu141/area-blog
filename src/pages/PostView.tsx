import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { format } from 'date-fns';
import { Loader2, ArrowLeft, User, Calendar } from 'lucide-react';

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

export default function PostView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profiles:user_id (email)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setPost(data);
    } catch (err) {
      console.error('Error fetching post:', err);
      navigate('/');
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

  if (!post) return null;

  return (
    <article className="max-w-4xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-brand-gray hover:text-black mb-12 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to stories
      </button>

      <header className="mb-12">
        <div className="flex items-center gap-6 mb-8 text-sm text-brand-gray">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span>{post.profiles?.email || 'Anonymous'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{format(new Date(post.created_at), 'MMMM d, yyyy')}</span>
          </div>
        </div>
        
        <h1 className="text-5xl md:text-7xl mb-8 leading-tight">
          {post.title}
        </h1>

        {post.image_url && (
          <div className="rounded-3xl overflow-hidden mb-12 shadow-2xl shadow-brand-olive/5">
            <img 
              src={post.image_url} 
              alt={post.title} 
              className="w-full h-auto object-cover max-h-[600px]"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
      </header>

      <div className="prose prose-lg max-w-none">
        {post.content.split('\n').map((paragraph, index) => (
          <p key={index} className="text-xl leading-relaxed text-black/80 mb-6 last:mb-0">
            {paragraph}
          </p>
        ))}
      </div>

      <footer className="mt-20 pt-12 border-t border-black/5">
        <div className="bg-brand-sage/30 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-serif mb-2">Enjoyed this story?</h3>
            <p className="text-brand-gray">Share it with your friends or explore more from Area.</p>
          </div>
          <Link 
            to="/" 
            className="bg-brand-olive text-white px-8 py-3 rounded-full font-medium hover:opacity-90 transition-all"
          >
            Explore more
          </Link>
        </div>
      </footer>
    </article>
  );
}
