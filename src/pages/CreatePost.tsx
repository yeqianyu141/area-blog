import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, Send, ArrowLeft, Image as ImageIcon, X } from 'lucide-react';

export default function CreatePost() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      let imageUrl = null;

      if (image) {
        const fileExt = image.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('blog-photos')
          .upload(filePath, image);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('blog-photos')
          .getPublicUrl(filePath);
        
        imageUrl = publicUrl;
      }

      const { error } = await supabase.from('posts').insert([
        {
          title,
          content,
          image_url: imageUrl,
          user_id: user.id,
        },
      ]);

      if (error) throw error;
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-brand-gray hover:text-black mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="mb-12">
        <h1 className="text-5xl md:text-6xl mb-4">Write a story.</h1>
        <p className="text-brand-gray text-lg">Share your thoughts with the community.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-4">
          {imagePreview ? (
            <div className="relative group rounded-3xl overflow-hidden bg-brand-sage/20 aspect-video">
              <img 
                src={imagePreview} 
                alt="Preview" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-video rounded-3xl border-2 border-dashed border-black/10 flex flex-col items-center justify-center gap-3 text-brand-gray hover:bg-brand-sage/20 hover:border-brand-olive/30 transition-all group"
            >
              <div className="p-4 rounded-full bg-brand-sage group-hover:bg-brand-olive/10 transition-colors">
                <ImageIcon className="w-8 h-8" />
              </div>
              <span className="font-medium">Add a cover image</span>
            </button>
          )}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />
        </div>

        <div className="space-y-2">
          <input
            type="text"
            required
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-4xl md:text-5xl font-serif bg-transparent border-none focus:outline-none placeholder:text-black/10"
          />
        </div>

        <div className="space-y-2">
          <textarea
            required
            placeholder="Tell your story..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            className="w-full text-xl leading-relaxed bg-transparent border-none focus:outline-none placeholder:text-black/10 resize-none"
          />
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100">
            {error}
          </div>
        )}

        <div className="pt-6 border-t border-black/5 flex justify-end">
          <button
            type="submit"
            disabled={loading || !title || !content}
            className="bg-brand-olive text-white px-8 py-4 rounded-full font-medium flex items-center gap-2 hover:opacity-90 transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Publish Post
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
