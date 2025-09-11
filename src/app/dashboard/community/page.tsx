
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { communityPosts as initialPosts } from '@/lib/data';
import Image from 'next/image';
import { Heart, MessageCircle, PlusCircle, Sparkles, Upload, ThumbsUp, Send } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { generateCommunityPost } from '@/ai/flows/generate-community-post';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Post {
    id: number;
    author: {
        name: string;
        avatarUrl: string;
    };
    timestamp: string;
    content: string;
    imageUrl?: string;
    likes: number;
    comments: { author: string; text: string }[];
    likedBy: string[];
}

export default function CommunityPage() {
    const [posts, setPosts] = useState<Post[]>(
        initialPosts.map(p => ({ ...p, comments: [], likedBy: [] }))
    );
    const [newPostContent, setNewPostContent] = useState('');
    const [newPostImage, setNewPostImage] = useState<File | null>(null);
    const [newPostImagePreview, setNewPostImagePreview] = useState<string | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);

    const { user } = useAuth();
    const { toast } = useToast();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setNewPostImage(selectedFile);
            setNewPostImagePreview(URL.createObjectURL(selectedFile));
        }
    };

    const handleAskAI = async () => {
        setAiLoading(true);
        try {
            const response = await generateCommunityPost();
            setNewPostContent(response.postContent);
        } catch (error) {
            toast({ variant: "destructive", title: "AI Error", description: "Could not generate post content." });
        } finally {
            setAiLoading(false);
        }
    };

    const handleCreatePost = () => {
        if (!newPostContent.trim() || !user) return;
        
        const newPost: Post = {
            id: posts.length + 1,
            author: {
                name: user.name,
                avatarUrl: `https://picsum.photos/seed/${user.name}/100/100`,
            },
            timestamp: 'Just now',
            content: newPostContent,
            imageUrl: newPostImagePreview || undefined,
            likes: 0,
            comments: [],
            likedBy: [],
        };

        setPosts([newPost, ...posts]);
        setNewPostContent('');
        setNewPostImage(null);
        setNewPostImagePreview(null);
        setIsDialogOpen(false);
    };

    const handleLike = (postId: number) => {
        setPosts(posts.map(post => {
            if (post.id === postId && user) {
                if (post.likedBy.includes(user.name)) {
                    // Unlike
                    return { ...post, likes: post.likes - 1, likedBy: post.likedBy.filter(u => u !== user.name) };
                } else {
                    // Like
                    return { ...post, likes: post.likes + 1, likedBy: [...post.likedBy, user.name] };
                }
            }
            return post;
        }));
    };
    
    const handleComment = (postId: number, commentText: string) => {
        if (!commentText.trim() || !user) return;
        setPosts(posts.map(post => {
            if (post.id === postId) {
                const newComment = { author: user.name, text: commentText };
                return { ...post, comments: [...post.comments, newComment] };
            }
            return post;
        }));
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Community Hub</h1>
                    <p className="text-muted-foreground">Share stories and connect with other pet lovers.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" /> Create Post
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Share something with the community</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <Textarea 
                                placeholder="What's on your mind? Or let AI inspire you!"
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                rows={5}
                            />
                             <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border">
                                {newPostImagePreview ? (
                                    <Image src={newPostImagePreview} alt="Pet preview" width={150} height={150} className="object-cover rounded-lg aspect-square" />
                                ) : (
                                    <Upload className="w-12 h-12 text-muted-foreground" />
                                )}
                                <Input id="picture-prof" type="file" accept="image/*" onChange={handleFileChange} className="mt-4" />
                            </div>
                        </div>
                        <DialogFooter className="sm:justify-between gap-2">
                             <Button onClick={handleAskAI} variant="outline" disabled={aiLoading}>
                                {aiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                Ask AI
                            </Button>
                            <Button onClick={handleCreatePost}>Share Post</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map(post => (
                    <Card key={post.id} className="shadow-lg overflow-hidden flex flex-col">
                        <CardHeader className="flex flex-row items-center gap-4 p-4">
                           <Avatar>
                                <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
                                <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle className="text-base">{post.author.name}</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 space-y-4 flex-1">
                            <p className="text-sm">{post.content}</p>
                            {post.imageUrl && (
                                <Image 
                                    src={post.imageUrl}
                                    alt="Post image"
                                    width={400}
                                    height={300}
                                    className="rounded-lg object-cover w-full aspect-video"
                                />
                            )}
                        </CardContent>
                        <CardFooter className="bg-secondary/50 p-2 flex flex-col items-start gap-2 text-sm">
                            <div className="flex items-center justify-between w-full px-2">
                                <div className="flex items-center gap-4">
                                     <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={() => handleLike(post.id)}>
                                        <ThumbsUp className={cn("h-4 w-4", post.likedBy.includes(user?.name || '') && "text-primary fill-primary")} /> {post.likes}
                                    </Button>
                                    <Button variant="ghost" size="sm" className="flex items-center gap-2">
                                        <MessageCircle className="h-4 w-4"/> {post.comments.length}
                                    </Button>
                                </div>
                                <span className="text-xs text-muted-foreground">{post.timestamp}</span>
                            </div>
                             <div className="w-full px-2 pt-2 space-y-2">
                                {post.comments.map((comment, index) => (
                                     <div key={index} className="text-xs bg-background/50 p-2 rounded-md">
                                        <span className="font-semibold">{comment.author}: </span>
                                        <span>{comment.text}</span>
                                    </div>
                                ))}
                                <form
                                    className="flex items-center gap-2 w-full"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const input = e.currentTarget.elements.namedItem('comment') as HTMLInputElement;
                                        handleComment(post.id, input.value);
                                        input.value = '';
                                    }}
                                >
                                    <Input name="comment" placeholder="Add a comment..." className="h-8 text-xs" />
                                    <Button type="submit" size="icon" className="h-8 w-8">
                                        <Send className="h-3 w-3" />
                                    </Button>
                                </form>
                            </div>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}

    