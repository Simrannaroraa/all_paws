
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { communityPosts as initialPosts } from '@/lib/data';
import Image from 'next/image';
import { Heart, MessageCircle, PlusCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';

export default function CommunityPage() {
    const [posts, setPosts] = useState(initialPosts);
    const [newPostContent, setNewPostContent] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { user } = useAuth();

    const handleCreatePost = () => {
        if (!newPostContent.trim() || !user) return;
        
        const newPost = {
            id: posts.length + 1,
            author: {
                name: user.name,
                avatarUrl: 'https://picsum.photos/seed/avatar1/100/100',
            },
            timestamp: 'Just now',
            content: newPostContent,
            imageUrl: 'https://picsum.photos/seed/newpost/400/300',
            likes: 0,
            comments: 0,
        };

        setPosts([newPost, ...posts]);
        setNewPostContent('');
        setIsDialogOpen(false);
    };

    return (
        <div className="max-w-3xl mx-auto w-full">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Community</h1>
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
                                placeholder="What's on your mind?"
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                            />
                            <Input type="file" />
                        </div>
                        <DialogFooter>
                            <Button onClick={handleCreatePost}>Share Post</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
            
            <div className="space-y-6">
                {posts.map(post => (
                    <Card key={post.id} className="shadow-lg overflow-hidden">
                        <CardHeader className="flex flex-row items-center gap-4 p-4">
                           <Avatar>
                                <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
                                <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle className="text-base">{post.author.name}</CardTitle>
                                <CardDescription>{post.timestamp}</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 space-y-4">
                            <p className="text-sm">{post.content}</p>
                            {post.imageUrl && (
                                <Image 
                                    src={post.imageUrl}
                                    alt="Post image"
                                    width={800}
                                    height={400}
                                    className="rounded-lg object-cover w-full aspect-video"
                                />
                            )}
                        </CardContent>
                        <CardFooter className="bg-secondary/50 p-2 flex items-center gap-4 text-sm">
                            <Button variant="ghost" size="sm" className="flex items-center gap-2">
                                <Heart className="h-4 w-4"/> {post.likes}
                            </Button>
                            <Button variant="ghost" size="sm" className="flex items-center gap-2">
                                <MessageCircle className="h-4 w-4"/> {post.comments}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
